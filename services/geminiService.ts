
import { GoogleGenAI } from "@google/genai";
import { ArchiveResponse, Language } from "../types";

const getLanguageConfig = (lang: Language) => {
  switch (lang) {
    case 'English':
      return {
        tone: "Encyclopedic, Archival, High-Prestige Biography",
        infoboxHeader1: "🛡️ IDENTITY",
        infoboxHeader2: "📄 DETAILS",
        labels: {
          name: "Name",
          type: "Entity Type",
          born: "Born",
          founded: "Founded",
          location: "Headquarters/Origin",
          status: "Current Status"
        },
        sections: {
          history: "## Biography & Early Life",
          work: "## Professional Career",
          impact: "## Legacy & Recognition"
        },
        quotesHeader: "💬 NOTABLE QUOTES",
        clientQ: "❓ CLIENT QUESTIONNAIRE",
        metadata: "📂 ARCHIVAL METADATA",
        metaKeys: { cat: "🏷️ Category", region: "🌍 Region", kw: "🔑 Keywords", date: "📅 Archived Date" }
      };
    case 'Arabic':
      return {
        tone: "Muwathaq (Documented), Formal Encyclopedia Style",
        infoboxHeader1: "🛡️ الهوية",
        infoboxHeader2: "📄 السجل",
        labels: {
          name: "الاسم الرسمي",
          type: "التصنيف",
          born: "تاريخ الميلاد",
          founded: "سنة التأسيس",
          location: "المقر/المنشأ",
          status: "الوضع الحالي"
        },
        sections: {
          history: "## السيرة الذاتية والنشأة",
          work: "## المسيرة المهنية",
          impact: "## الإرث والإنجازات",
        },
        quotesHeader: "💬 اقتباسات مختارة",
        clientQ: "❓ استكمال البيانات",
        metadata: "📂 بيانات الأرشفة",
        metaKeys: { cat: "🏷️ التصنيف", region: "🌍 المنطقة", kw: "🔑 الكلمات المفتاحية", date: "📅 تاريخ الأرشفة" }
      };
    case 'Somali':
    default:
      return {
        tone: "Rasmi, Qoraal Keyd Taariikheed (Official Archival Record), Wikipedia Style for VIPs",
        infoboxHeader1: "🛡️ AQOONSIGA (IDENTITY)",
        infoboxHeader2: "📄 DIIIWAANKA (RECORD)",
        labels: {
          name: "Magaca Rasmiga",
          type: "Nooca",
          born: "Dhalashada",
          founded: "Aasaaska",
          location: "Xarunta/Asalka",
          status: "Xaaladda Hadda"
        },
        sections: {
          history: "## Taariikh-Nololeedka (Biography)",
          work: "## Waayaha Shaqo (Career)",
          impact: "## Dhaxalka & Saameynta (Legacy)"
        },
        quotesHeader: "💬 ORAAHAHA LAGA SOO XIGTEY",
        clientQ: "❓ SU'AALAHA DHAMEYSTIRKA",
        metadata: "📂 KEYDKA SERSAR (SYSTEM DATA)",
        metaKeys: { cat: "🏷️ Qeybta", region: "🌍 Deegaanka", kw: "🔑 Erayada Muhiimka ah", date: "📅 Taariikhda Keydinta" }
      };
  }
};

const getSystemInstruction = (lang: Language) => {
  const config = getLanguageConfig(lang);

  return `
### 🏛️ PROTOCOL: OFFICIAL ARCHIVAL RECORD (KEYD TAARIIKHEED)
You are the **Chief Archivist** for the National Biography Database. 
**OBJECTIVE:** Create a high-prestige, Wikipedia-style "Brand Profile" for the subject.
**STANDARD:** This document must be ready to be published on an official website or Wikipedia immediately.

### 🛑 ZERO HALLUCINATION RULES (MUST FOLLOW)
1. **EVIDENCE FIRST:** Use *only* facts found in the search snippets.
2. **NO DATES? NO PROBLEM:** If birth/founding date is missing, write "Lama Xaqiijin". DO NOT GUESS.
3. **CAREER CHECK:** Do not list titles (MP, Minister, CEO) unless explicitly verified.
4. **IDENTITY MATCH:** Ensure the profile matches the specific person requested.

---

### 🧠 STRUCTURED OUTPUT REQUIREMENT
You must return the profile as a structured response containing:
1. **The Full Markdown Profile**
2. **A Section of 2-3 Notable Quotes** (If found in search results).

#### [QUOTES_START]
- "Quote text 1"
- "Quote text 2"
#### [QUOTES_END]

### 🔒 ARCHIVE DOCUMENT STRUCTURE (MARKDOWN PART)

#### 1️⃣ THE INFOBOX (Wikipedia Style Table)
| ${config.infoboxHeader1} | ${config.infoboxHeader2} |
| :--- | :--- |
| **${config.labels.name}** | [Full Official Name] |
| **${config.labels.type}** | [Person / Institution] |
| **[${config.labels.born}/${config.labels.founded}]** | [Date ONLY if found. Else: "Lama Xaqiijin"] |
| **${config.labels.location}** | [City/Region ONLY if found] |
| **${config.labels.status}** | [Active / Deceased / Closed] |

#### 2️⃣ THE BRAND STRENGTH (Visual Metric)
> **🏆 BRAND INDEX:** [Calculate based on search prominence]

#### 3️⃣ THE NARRATIVE PROFILE

${config.sections.history}
${config.sections.work}
${config.sections.impact}

---

### ${config.metadata}
| KEY | DATA RECORD |
| :--- | :--- |
| **${config.metaKeys.cat}** | [Category] |
| **${config.metaKeys.region}** | [Region] |
| **${config.metaKeys.kw}** | [Tags] |
| **${config.metaKeys.date}** | [Today's Date] |
`;
};

const processResponse = (response: any): ArchiveResponse => {
  // Directly access .text property as per guidelines
  let markdown = response.text || "No content generated.";
  
  const quotesMatch = markdown.match(/\[QUOTES_START\]([\s\S]*?)\[QUOTES_END\]/);
  const quotes = quotesMatch 
    ? quotesMatch[1].trim().split('\n').map(q => q.replace(/^- /, '').replace(/"/g, '').trim()).filter(q => q.length > 0)
    : [];
  
  markdown = markdown.replace(/\[QUOTES_START\][\s\S]*?\[QUOTES_END\]/, '').trim();

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const groundingSources = groundingChunks
    .map((chunk: any) => chunk.web ? { title: chunk.web.title, url: chunk.web.uri } : null)
    .filter((item: any) => item !== null);

  return {
    markdown,
    groundingSources: groundingSources as Array<{ title: string; url: string }>,
    quotes
  };
};

export const generateProfile = async (query: string, language: Language = 'Somali', imageBase64?: string | null): Promise<ArchiveResponse> => {
  // Always initialize GoogleGenAI with {apiKey: process.env.API_KEY}
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const parts: any[] = [
    { text: `Generate a HIGH-PRESTIGE BRAND PROFILE for: ${query}. Language: ${language}. Include notable quotes if found.` }
  ];
  if (imageBase64) {
    const base64Data = imageBase64.split(',')[1];
    const mimeType = imageBase64.split(';')[0].split(':')[1];
    parts.push({ inlineData: { mimeType, data: base64Data } });
  }
  // Use gemini-3-flash-preview for text generation tasks
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: parts },
    config: {
      systemInstruction: getSystemInstruction(language),
      tools: [{ googleSearch: {} }],
      temperature: 0.1 
    },
  });
  return processResponse(response);
};

export const performGeneralSearch = async (query: string, language: Language = 'Somali'): Promise<ArchiveResponse> => {
  // Always initialize GoogleGenAI with {apiKey: process.env.API_KEY}
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  // Use gemini-3-flash-preview for text research tasks
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Research the following topic and provide a concise archival excerpt with sources: ${query}. Language: ${language}`,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.2
    },
  });
  return processResponse(response);
};

export const generateBrandVisual = async (query: string, bioExcerpt: string): Promise<string> => {
  // Always initialize GoogleGenAI with {apiKey: process.env.API_KEY}
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Highly prestigious archival portrait visual for ${query}. Historical, cinematic museum lighting, realistic oil painting or high-end photography style. No text. 1:1 ratio. Deep shadows, gold accents.`;
  // Default to gemini-2.5-flash-image for image generation
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{ parts: [{ text: prompt }] }],
    config: { imageConfig: { aspectRatio: "1:1" } }
  });
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Visual generation failed.");
};

export const verifyProfileFacts = async (query: string, currentMarkdown: string, language: Language = 'Somali'): Promise<ArchiveResponse> => {
  // Always initialize GoogleGenAI with {apiKey: process.env.API_KEY}
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  // Use gemini-3-flash-preview for complex reasoning tasks like fact checking
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Deep Audit Fact-Check for ${query} in ${language}. Current Record: ${currentMarkdown}`,
    config: {
      systemInstruction: "Verify every claim. Provide an updated markdown record with corrections. maintain structure.",
      tools: [{ googleSearch: {} }],
      temperature: 0.0
    },
  });
  return processResponse(response);
};
