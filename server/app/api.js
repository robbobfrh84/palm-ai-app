const express = require('express')
const { htmlColors } = require('./colors.js')
const { reqTextPrompt } = require('./ai.js')

const buildAPI = function() {
  const app = express()
  const PORT = process.env.PORT || 8080;

  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*")
    res.header("Access-Control-Allow-Headers", "Content-Type")
    res.header("Access-Control-Allow-Methods", "GET, OPTIONS")
    if (req.method === "OPTIONS") {
      return res.sendStatus(204)
    }
    next()
  })

  app.get('/', (req, res)=>{res.send(`<h1> Color A.I. </h1> <hr> <h3> API😊 Nothing at root url, try adding an endpoint > '/cat/4' </h3>`)})
  app.get('/:thing/:colors',  asyncWrapper(getTextPrompt))
  app.get('*', (req, res) => {res.status(404).send('<h1>404<h1>') }) // * ALWAYS HAVE AS LAST ROUTE
  app.use((err, req, res, next) => {
    console.error("API request failed:", err)
    const status = err.status === 402 ? 402 : 502
    res.status(status).json({
      error: status === 402
        ? "The color search service is temporarily unavailable because its API credits are depleted."
        : "The color search service could not complete the request.",
    })
  })
  app.listen(PORT, ()=>{ console.log(`🌋  API Server url: http://localhost:${PORT}/ 🏡`) })
}

async function getTextPrompt(req, res) {
  const { thing, colors } = req.params
  const { validOutputs } = await reqTextPrompt(thing, colors)
  const colorObjectArray = []
  htmlColors.forEach(c=>{
    if (validOutputs.includes(c.name)) {
      colorObjectArray.push(c)
    }
  })
  return { validOutputs, colorObjectArray }
}


/* ⚙️ toolkit 🛠️ */
function asyncWrapper(func) {
  return (req, res, next) => {
    return Promise.resolve(func(req, res))
      .then((result) => res.send(result))
      .catch((err) => next(err))
  }
}

module.exports = { buildAPI }


/* 💾 PRESERVED NOTES 📝 */

// app.get('/:id/:options',  asyncWrapper(asyncReq))

// app.get('/:id', asyncWrapper(async (req)=>{
//   const { validOutputs } = await reqTextPrompt(req.params.id)
//   return validOutputs
// }))
