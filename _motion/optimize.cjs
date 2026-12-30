// Run from the repository after updating originals. Jekyll serves the checked-in copies.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const { pages, dataFor } = require('./content.cjs');
process.chdir(path.join(__dirname, '..'));
const out = 'assets/motion/webp/';
const sources = new Set([
  ...pages.flatMap(page => Object.values(dataFor(page).media)),
  'images/research/interaction-head.jpg',
  ...['duo','robot','palm','portrait-light','hero','manipulation-hand-wide','lab','gait-lab','wearable','sensor']
    .map(name => 'assets/motion/images/' + name + '.png')
]);
async function generate() {
  const images = {};
  fs.mkdirSync(out, { recursive: true });
  for (const file of [...sources].sort()) {
    const {name,dir} = path.parse(file);
    const input = sharp(file).autoOrient();
    const plate = ['duo','robot','palm'].includes(name);
    const member = file.startsWith('images/members/');
    const diagram = file.startsWith('images/news/');
    const maxWidth = member ? 480 : name === 'li-min-portrait' ? 1000 : 1600;
    const quality = plate ? 92 : member ? 84 : 87;
    const key = path.basename(dir) + '-' + name;
    const encode = async (width, suffix) => {
      const job = input.clone();
      // Canvas samples the hand plates at fixed pixel coordinates.
      if (width) job.resize({width, withoutEnlargement: true});
      const {data,info} = await job.webp({quality,effort:5,smartSubsample:true,lossless:diagram}).toBuffer({resolveWithObject:true});
      const filename = key + suffix + '.webp';
      if (!plate && !suffix && data.length >= fs.statSync(file).size) return null;
      fs.writeFileSync(out+filename,data);
      return {file:filename, width:info.width, height:info.height};
    };
    const image = await encode(plate ? null : maxWidth,'');
    if (!image) continue;
    if (!plate && !diagram && image.width > 1040) {
      image.small = (await encode(768,'-768')).file;
    }
    images[file] = image;
    console.log(file, image.width, image.height, fs.statSync(out+image.file).size);
  }
  fs.writeFileSync('_motion/images.json', JSON.stringify(images,null,2)+'\n');
}
generate().catch(err=>{console.error(err);process.exitCode=1});
