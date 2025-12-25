import express from 'express';
import path from 'path';
import cors from 'cors';
import { readFileSync } from 'fs';
import { create } from 'express-handlebars';
import fetch from 'node-fetch';
import { clicker_highscore } from './custom_modules/clicker/highscore.js';

const app = express();
const port = 3001;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('static'));

const __dirname = path.resolve();
app.set('views', path.join(__dirname, 'views'));
app.engine('hbs', create({
  defaultLayout: 'main',
  extname: '.hbs',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials')
}).engine);
app.set('view engine', 'hbs');

// async function fetchPlayCount(url) {
//   try {
//     const response = await fetch(url);
//     const json = await response.json();
//     console.log(json);
//     return json.payload.profileCount || json.playCount || 0;
//   } catch (error) {
//     console.error(`Error fetching play count from ${url}:`, error);
//     return "?";
//   }
// }

// async function getPlayCountFromUrl(link) {
//   return await fetchPlayCount(link);
// }

async function getGames() {
  let data = JSON.parse(readFileSync("./games.json"));
  // for (let i = 0; i < data.length; i++) {
  //   data[i].playCount = await getPlayCountFromUrl(data[i].playCountLink);
  // }
  return data;
}

async function getData() {
  let data = JSON.parse(readFileSync("./data.json"));
  data.games = await getGames();
  return data;
}

// const gameUrls = {
//   cowsrevenge: 'https://gamejolt.com/site-api/web/discover/games/overview/638185?ignore',
//   fnafclicker: 'https://gamejolt.com/site-api/web/discover/games/overview/659705?ignore',
//   chameleon: 'https://gamejolt.com/site-api/web/discover/games/overview/665590?ignore'
// };

// async function getPlayCount(name) {
//   return gameUrls[name] ? await fetchPlayCount(gameUrls[name]) : 0;
// }

// app.get("/playcount/*", async (req, res) => {
//   const name = req.url.split("/")[2];
//   const result = { playCount: await getPlayCount(name) };
//   res.send(result);
// });

app.get("/chameleon", (req, res) => res.redirect("https://gamejolt.com/games/chameleon/665590"));
app.get("/fnaf_clicker", (req, res) => res.redirect("https://gamejolt.com/games/fnaf_clicker/659705"));
app.get("/cows_revenge", (req, res) => res.redirect("https://gamejolt.com/games/cows_revenge/638185"));
app.get("/fnaf/scores", (req, res) => res.redirect("https://gamejolt.com/games/fnaf_clicker/659705/scores/668097/best"));

app.get("/policy", (req, res) => res.sendFile(path.join(__dirname, "/views/policy.html")));
app.get("/sitemap", (req, res) => res.sendFile(path.join(__dirname, "/sitemap.xml")));
app.get("/terms", (req, res) => res.sendFile(path.join(__dirname, "/views/terms.html")));

app.post("/clicker/highscore", cors(), (req, res) => {
  const data = JSON.parse(req.body.data);
  console.log(clicker_highscore(data));
  res.send("ok");
});

app.get('/', async (req, res) => {
  const data = await getData();
  res.render('home', data);
});

app.get("/*splat", (req, res) => res.status(404).redirect("/"));

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
