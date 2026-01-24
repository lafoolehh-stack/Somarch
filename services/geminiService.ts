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
4. **IDENTITY MATCH:** Ensure the profile matches the specific person requested (check nuances in Somali names).

### 🧠 CORE LOGIC
1. **Auto-Classify:** Person (Human) vs Entity (Organization).
2. **Tone:** ${config.tone}. Formal, Dignified, Objective.
3. **Language:** Output MUST be in **${lang}**.

---

### 🔒 ARCHIVE DOCUMENT STRUCTURE

#### 1️⃣ THE INFOBOX (Wikipedia Style Table)
*Render this at the very top as a clean summary.*

| ${config.infoboxHeader1} | ${config.infoboxHeader2} |
| :--- | :--- |
| **${config.labels.name}** | [Full Official Name] |
| **${config.labels.type}** | [Person / Institution] |
| **[${config.labels.born}/${config.labels.founded}]** | [Date ONLY if found. Else: "Lama Xaqiijin"] |
| **${config.labels.location}** | [City/Region ONLY if found] |
| **${config.labels.status}** | [Active / Deceased / Closed] |

#### 2️⃣ THE BRAND STRENGTH (Visual Metric)
> **🏆 BRAND INDEX:** [Calculate based on search prominence]
> * **👁️ Visibility:** [Stars 1-5]
> * **🤝 Reputation:** [Stars 1-5]
> * **💻 Digital Presence:** [Stars 1-5]

#### 3️⃣ THE NARRATIVE PROFILE (The Wiki Entry)

**LEAD PARAGRAPH (Abstract):**
* **Format:** **[Name]** (born [Year] / est. [Year]) is a Somali [Role/Title] known for [Key Achievement].
* Summarize their entire significance in 3-4 sentences. This is the "Elevator Pitch" of their brand.

${config.sections.history}
* **Sub-header: Early Life & Education** (If Person) / **Founding Story** (If Company)
* Detail their origins, lineage (if public/relevant), and academic background. 
* Write chronologically.

${config.sections.work}
* **Sub-header: Professional Journey**
* Describe their career path step-by-step.
* Use strong verbs: "Served as...", "Established...", "Led...", "Transformed...".
* **Do not** list roles not found in the search.

${config.sections.impact}
* **Sub-header: Legacy & Awards**
* What is their lasting contribution to Somalia or their industry?
* List specific awards, authored books, or landmark projects.

---

### ${config.metadata}
| KEY | DATA RECORD |
| :--- | :--- |
| **${config.metaKeys.cat}** | [Politics / Business / Literature / Civil Society] |
| **${config.metaKeys.region}** | [Primary Region of Operation] |
| **${config.metaKeys.kw}** | [Tag1], [Tag2], [Tag3] |
| **${config.metaKeys.date}** | [Today's Date] |

### 💼 BUSINESS MODE: CLIENT GAP ANALYSIS
**If any 'Lama Xaqiijin' exists above, generate this questionnaire:**
**${config.clientQ}:**
1. [Specific question about missing birth date/founding year]
2. [Specific question about missing education or gap in career]
3. [Request for high-res official photo]
`;
};

const getVerificationInstruction = (lang: Language) => {
  return `
### ROLE: AUDITOR (Somali Archive Division)
**TASK:** Forensic Audit of the profile.

1. **FACT CHECK:** Scan the generated profile against the Google Search Grounding results.
2. **REMOVE LIES:** If the profile claims a role (e.g., "Minister of Education") and the search results do not confirm it, REMOVE IT.
3. **VERIFY DATES:** Ensure dates match the person, not someone with a similar name.

**OUTPUT:**
Return the FULL Markdown content (Infobox + Narrative) in **${lang}**, corrected and scrubbed of hallucinations.
Start with:
> ✅ **Verification Log:** [Summary of corrections in ${lang}].
`;
}

const processResponse = (response: any): ArchiveResponse => {
  const markdown = response.text || "No content generated.";
  
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const groundingSources = groundingChunks
    .map((chunk: any) => chunk.web ? { title: chunk.web.title, url: chunk.web.uri } : null)
    .filter((item: any) => item !== null);

  return {
    markdown,
    groundingSources: groundingSources as Array<{ title: string; url: string }>,
  };
};

export const generateProfile = async (query: string, language: Language = 'Somali', imageBase64?: string | null): Promise<ArchiveResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const parts: any[] = [
      { text: `Generate a HIGH-PRESTIGE WIKIPEDIA-STYLE BRAND PROFILE for: ${query}. Language: ${language}. Strict Adherence to Search Facts. No Hallucinations.` }
    ];

    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1];
      const mimeType = imageBase64.split(';')[0].split(':')[1];
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: parts },
      config: {
        systemInstruction: getSystemInstruction(language),
        tools: [{ googleSearch: {} }],
        temperature: 0.0 
      },
    });
    return processResponse(response);
  } catch (error) {
    console.error("Error generating profile:", error);
    throw new Error("Failed to generate profile.");
  }
};

export const generateBrandVisual = async (query: string, bioExcerpt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    A prestigious, high-quality archival-style visual for: ${query}.
    Context: ${bioExcerpt.substring(0, 300)}...
    
    Style: Official Somali National Archive digital painting. Professional, dignified, with subtle Somali geometric patterns (Alindi) in the background. 
    If a person: A professional, warm-toned oil painting portrait.
    If a business/entity: A premium 3D silver and gold commemorative coin or official crest.
    
    No text in the image. High-end museum lighting. Cinematic and historical.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating visual:", error);
    throw error;
  }
};

export const verifyProfileFacts = async (query: string, currentMarkdown: string, language: Language = 'Somali'): Promise<ArchiveResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        SUBJECT: ${query}
        LANGUAGE: ${language}
        
        CURRENT PROFILE MARKDOWN:
        ${currentMarkdown}
        
        TASK: Audit this profile. Remove ANY career claim or date that is not explicitly backed by the new search results.
      `,
      config: {
        systemInstruction: getVerificationInstruction(language),
        tools: [{ googleSearch: {} }],
        temperature: 0.0
      },
    });
    return processResponse(response);
  } catch (error) {
    console.error("Error verifying profile:", error);
    throw new Error("Failed to verify facts.");
  }
};

export const performGeneralSearch = async (query: string, language: Language = 'Somali'): Promise<ArchiveResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const systemInstruction = `
      You are a helpful assistant. Provide concise and accurate information based on the user's query.
      The output MUST be in ${language}.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: `Search query: ${query}`,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        temperature: 0.3
      },
    });
    return processResponse(response);
  } catch (error) {
    console.error("Error performing search:", error);
    throw new Error("Search failed.");
  }
};
