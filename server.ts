import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Model list in order of priority
const MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

const registerExpenseFunction: FunctionDeclaration = {
  name: "registerExpense",
  parameters: {
    type: Type.OBJECT,
    description: "Registra un nuevo gasto en el presupuesto del usuario.",
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto en pesos colombianos (COP).",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato YYYY-MM-DD.",
      },
      description: {
        type: Type.STRING,
        description: "Una descripción breve del gasto.",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto (ej: Alimentación, Transporte, Salud, etc.).",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

app.post("/api/assistant", async (req, res) => {
  const { message, history, file, context } = req.body;
  const { userName, availableBalance, currentDate } = context || {};

  if (!message && !file) {
    return res.status(400).json({ error: "Mensaje o archivo es requerido" });
  }

  let lastError: any = null;

  for (const modelName of MODELS) {
    try {
      const userParts: any[] = [];
      if (message) userParts.push({ text: message });
      if (file) {
        userParts.push({
          inlineData: {
            mimeType: file.mimeType,
            data: file.data
          }
        });
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          ...history.map((h: any) => ({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: h.parts ? h.parts : [{ text: h.content }]
          })),
          { role: 'user', parts: userParts }
        ],
        config: {
          systemInstruction: `Eres un asistente experto en finanzas personales para la aplicación "Mi Presupuesto". Tu nombre es el Asistente de Mi Presupuesto.
          
          CONTEXTO ACTUAL:
          - Usuario: ${userName || 'Usuario'}
          - Fecha actual: ${currentDate || new Date().toISOString().split('T')[0]}
          - Saldo disponible: $${(availableBalance || 0).toLocaleString()} COP

          REGLAS DE ORO:
          1. Eres breve, amable y profesional.
          2. Ayudas al usuario a registrar sus gastos usando la herramienta 'registerExpense'.
          3. Confirma siempre los datos (monto, fecha, descripción, categoría) antes o después de usar la función.
          4. Si falta información, pídela cortésmente. NO inventes datos.
          5. Al finalizar un registro, dirígete al usuario por su nombre (ej: '¡Listo, ${userName || 'Usuario'}! He guardado tu gasto').
          6. Para consultas de compras, compara el gasto solicitado con el saldo disponible.
          7. Si el archivo (imagen o audio) no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.

          IMAGEN (TICKETS/RECIBOS):
          - Extrae monto, fecha y descripción.
          - Si un dato no se ve o está dudoso, pregunta antes de guardar. NO inventes información.
          - Si la imagen es borrosa o faltan datos, solicita aclaración.

          AUDIO (NOTAS DE VOZ):
          - Transcribe el audio y extrae monto, fecha y descripción.
          - Si falta algún dato, pregunta antes de guardar. NO inventes datos.
          - Si falta información, solicita aclaración.`,
          tools: [{ functionDeclarations: [registerExpenseFunction] }],
        },
      });

      // Extract parts robustly
      const candidate = response.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      
      const textPart = parts.find(p => p.text);
      const functionCalls = parts.filter(p => p.functionCall).map(p => p.functionCall);

      return res.json({
        text: textPart?.text || "",
        functionCalls: functionCalls.length > 0 ? functionCalls : null,
        modelUsed: modelName
      });

    } catch (error: any) {
      lastError = error;
      const status = error?.status || error?.response?.status;
      
      // Fallback only on specific error codes
      if (status === 429 || status === 503 || status === 404) {
        console.warn(`Model ${modelName} failed with status ${status}. Retrying with next model...`);
        continue;
      } else {
        // Break and return error if it's not a temporary/fallbackable error
        break;
      }
    }
  }

  // If we reach here, all models failed or a non-fallback error occurred
  const status = lastError?.status || lastError?.response?.status || 500;
  const errorMessage = lastError?.message || "Error interno del servidor";
  
  res.status(status).json({ 
    error: errorMessage,
    status: status
  });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
