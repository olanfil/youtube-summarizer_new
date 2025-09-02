import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Инициализация Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Функция для извлечения ID видео из URL
function extractVideoId(url: string): string | null {
    const regex = /(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const matches = url.match(regex);
    return matches ? matches[1] : null;
}

export async function POST(request: Request) {
  console.log("INFO: Received a new request to /api/summarize");
  try {
    const { youtubeUrl } = await request.json();

    if (!youtubeUrl) {
      console.warn("WARN: Request received without youtubeUrl");
      return NextResponse.json({ message: 'URL видео не предоставлен' }, { status: 400 });
    }

    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      console.warn(`WARN: Invalid YouTube URL format: ${youtubeUrl}`);
      return NextResponse.json({ message: 'Неверный формат URL YouTube' }, { status: 400 });
    }

    // --- 1. Получение транскрипта с RapidAPI ---
    console.log(`INFO: Fetching transcript for video ID: ${videoId}`);
    const transcriptUrl = `https://${process.env.RAPIDAPI_HOST}/transcript?video_id=${videoId}&lang=en`;
    const transcriptOptions = {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY!,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST!
      }
    };

    const transcriptResponse = await fetch(transcriptUrl, transcriptOptions);
    if (!transcriptResponse.ok) {
      console.error(`ERROR: RapidAPI failed with status ${transcriptResponse.status}`);
      return NextResponse.json({ message: 'Не удалось получить транскрипт видео.' }, { status: 502 }); // Bad Gateway
    }

    const transcriptData = await transcriptResponse.json();
    console.log("DEBUG: RapidAPI transcriptData:", JSON.stringify(transcriptData, null, 2));
    const fullTranscript = transcriptData[0].transcriptionAsText;
    if (!fullTranscript) {
      console.error("ERROR: No full transcript found in RapidAPI response.");
      return NextResponse.json({ message: 'Не удалось получить полный транскрипт видео.' }, { status: 502 });
    }
    console.log("INFO: Successfully fetched and combined transcript.");
    console.log("DEBUG: Full transcript sent to Gemini:", fullTranscript.substring(0, 200) + "..."); // Логируем первые 200 символов

    // --- 2. Суммаризация с помощью Gemini ---
    console.log("INFO: Sending transcript to Gemini API for summarization.");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Ты — эксперт в анализе и структурировании информации. 
      Твоя задача — создать подробное и хорошо структурированное краткое содержание (summary) на русском языке для предоставленного ниже транскрипта видео.
      
      Требования к содержанию:
      1.  **Полнота**: Убедись, что все ключевые идеи, аргументы и выводы из транскрипта отражены.
      2.  **Структура**: Разбей содержание на логические блоки или разделы с подзаголовками, если это уместно.
      3.  **Ясность**: Изложи мысли четко и лаконично, избегая дословного копирования.
      4.  **Язык**: Итоговый текст должен быть на русском языке.

      Транскрипт для обработки:
      ---
      ${fullTranscript}
      ---
    `;

    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    console.log("INFO: Successfully received summary from Gemini.");

    return NextResponse.json({ summary });

  } catch (error) {
    console.error("FATAL: An unexpected error occurred in /api/summarize", error);
    return NextResponse.json({ message: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
