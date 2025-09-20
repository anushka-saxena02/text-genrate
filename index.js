const express = require('express');
const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
require("dotenv").config();

const app = express();
app.use(express.json());

const inputImage = path.join(__dirname, 'input.jpg');  
const outputFolder= path.join(__dirname, 'output');
if (!fs.existsSync(outputFolder)) fs.mkdirSync(outputFolder);

const textPosition = {
  name: { x: 300, y: 350 },
  age: { x: 300, y: 400 },
  disease: { x: 300, y: 450 },
  date: { x: 300, y: 500 },
  doctor: { x: 300, y: 550 }
};
const linkFile = path.join(__dirname, 'image-links.json');
function saveCertificateLink(url) {
  let links = [];
  if (fs.existsSync(linkFile)) {
    links = JSON.parse(fs.readFileSync(linkFile, 'utf8'));
  }
  links.push({ url, createdAt: new Date().toISOString() });
  fs.writeFileSync(linkFile, JSON.stringify(links, null, 2));
}
app.post('/api/generate', async (req, res) => {
  try {
    const { name, age, disease, date, doctor } = req.body;
    if (!name || !disease || !date || !doctor) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const template = await loadImage(inputImage);
    const canvas = createCanvas(template.width, template.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(template, 0, 0, template.width, template.height);
    ctx.fillStyle = 'black';
    ctx.font = '30px Arial';
    ctx.textAlign = 'left';

    
    ctx.fillText(name, textPosition.name.x,textPosition.name.y);
    ctx.fillText(age || '', textPosition.age.x, textPosition.age.y);
    ctx.fillText(disease, textPosition.disease.x, textPosition.disease.y);
    ctx.fillText(date,textPosition.date.x, textPosition.date.y);
    ctx.fillText(doctor, textPosition.doctor.x, textPosition.doctor.y);

    
    const timestamp = Date.now();
    const outputFile = path.join(outputFolder, `certificate-${timestamp}.jpg`);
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
app.use('/output', express.static(outputFolder));
app.listen(process.env.PORT,()=>{
    console.log("running port is" , process.env.PORT)
})
