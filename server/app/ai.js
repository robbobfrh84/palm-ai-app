const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} = require("@google/generative-ai");

const { log } = require('console');
const { getPromptString } = require('./prompt.js');
const { validColors } = require('./colors.js');

const dotenv = require('dotenv');
dotenv.config();

const API_KEY = process.env.AI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

const reqTextPrompt = async function(thing, colors) {
  if (!API_KEY) {
    const error = new Error("AI_API_KEY is not configured")
    error.status = 500
    throw error
  }

  const promptString = getPromptString(thing, colors);
  const chatSession = model.startChat({
    generationConfig,
    history: [],
  });

  const result = await chatSession.sendMessage(promptString)
  let outputs = JSON.parse(result.response.text())
  console.log('\n * thing, outputs:', thing, outputs)
  if (outputs.output) {
    outputs = outputs.output
  } else if (outputs[thing]) {
    outputs = outputs[thing]
  }
  if (typeof outputs === 'string') {
    outputs = outputs.split(',').map(item => item.trim())
  }
  if (!Array.isArray(outputs)) {
    throw new Error("Gemini returned an unexpected response format")
  }
  console.log(' 💅 Curated outputs:', outputs)
  const { validOutputs, invalidOutputs } = isValidColors(outputs)
  return { outputs, invalidOutputs, validOutputs }
}
  
function isValidColors(outputs) {
  const validOutputs = []
  const invalidOutputs = []
  outputs.forEach( color => {
    let validColor = false
    validColors.split(", ").forEach(c => {
      if (c === color) {
        validColor = true
        validOutputs.push(color)
      }
    })
    if (!validColor) {
      invalidOutputs.push(color)
    }
  })
  return { validOutputs, invalidOutputs }
}

module.exports = { reqTextPrompt }