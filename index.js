const express = require('express');
const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
require("dotenv").config();

const app = express();
app.use(express.json());

const INPUT_IMAGE = path.join(__dirname, 'input.jpg');  
const OUTPUT_FOLDER = path.join(__dirname, 'output');
if (!fs.existsSync(OUTPUT_FOLDER)) fs.mkdirSync(OUTPUT_FOLDER);

const TEXT_POSITIONS = {
  name: { x: 300, y: 350 },
  age: { x: 300, y: 400 },
  illness: { x: 300, y: 450 },
  date: { x: 300, y: 500 },
  doctor: { x: 300, y: 550 }
};

const LINKS_FILE = path.join(__dirname, 'image-links.json');
function saveCertificateLink(url) {
  let links = [];
  if (fs.existsSync(LINKS_FILE)) {
    links = JSON.parse(fs.readFileSync(LINKS_FILE, 'utf8'));
  }
  links.push({ url, createdAt: new Date().toISOString() });
  fs.writeFileSync(LINKS_FILE, JSON.stringify(links, null, 2));
}

app.post('/api/generate', async (req, res) => {
  try {
    const { name, age, illness, date, doctor } = req.body;
    if (!name || !illness || !date || !doctor) {
      return res.status(400).json({ error: 'Missing required fields' });
    }


    const template = await loadImage(INPUT_IMAGE);

    const canvas = createCanvas(template.width, template.height);
    const ctx = canvas.getContext('2d');


    ctx.drawImage(template, 0, 0, template.width, template.height);

    
    ctx.fillStyle = 'black';
    ctx.font = '30px Arial';
    ctx.textAlign = 'left';

    
    ctx.fillText(name, TEXT_POSITIONS.name.x, TEXT_POSITIONS.name.y);
    ctx.fillText(age || '', TEXT_POSITIONS.age.x, TEXT_POSITIONS.age.y);
    ctx.fillText(illness, TEXT_POSITIONS.illness.x, TEXT_POSITIONS.illness.y);
    ctx.fillText(date, TEXT_POSITIONS.date.x, TEXT_POSITIONS.date.y);
    ctx.fillText(doctor, TEXT_POSITIONS.doctor.x, TEXT_POSITIONS.doctor.y);

    
    const timestamp = Date.now();
    const outputFile = path.join(OUTPUT_FOLDER, `certificate-${timestamp}.jpg`);
    const buffer = canvas.toBuffer('image/jpeg');
    fs.writeFileSync(outputFile, buffer);
    const url = `http://localhost:3000/output/certificate-${timestamp}.jpg`;
    saveCertificateLink(url);

    res.json({ message: 'image generated', url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error generating ' });
  }
});
app.use('/output', express.static(OUTPUT_FOLDER));
app.listen(process.env.PORT,()=>{
    console.log("running port is" , process.env.PORT)
})