// Photo-space outlines measured on the existing catalog assets. Each profile
// maps its physical outline back into the original, unmodified photograph.
// The same outline drives CSS clipping, pointer hit-testing and mesh UVs.
const circle = (x, y, rx, ry = rx) => Array.from({ length: 128 }, (_, i) => {
  const angle = i * Math.PI / 64;
  return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
});

const profiles = {
  'assets/mirror-blue.webp':  [709, 710, circle(345, 358, 282, 283)],
  'assets/round-rosette.webp': [709, 917, circle(340, 504, 304, 304)],
  'assets/mirror-white.webp': [709, 710, circle(357, 394, 257, 242)],
  'assets/star-crimson.webp': [709, 1030, circle(345, 580, 299, 301)],
  'assets/star-flower.webp': [709, 957, [
    [70,416],[157,362],[169,273],[275,281],[332,220],[413,282],[499,268],
    [522,364],[602,402],[566,490],[607,577],[524,624],[511,718],
    [415,709],[347,776],[275,712],[181,725],[161,631],[79,588],[115,497]
  ]],
  'assets/wood-frame.webp': [709,863,[[61,145],[642,145],[646,724],[67,739]]],
  'assets/mirror-gold.webp': [709,944,[
    [49,441],[51,410],[59,375],[70,342],[86,312],[105,282],[129,255],[155,231],
    [184,212],[215,196],[251,183],[289,175],[323,172],[362,174],[398,179],
    [436,189],[473,204],[505,222],[537,244],[565,267],[593,296],[616,326],
    [637,361],[653,396],[665,430],[674,468],[678,508],[676,544],[669,580],
    [657,615],[641,646],[621,677],[597,702],[572,725],[544,743],[509,760],
    [474,772],[436,779],[400,781],[362,780],[325,774],[289,765],[253,751],
    [217,734],[184,711],[153,684],[124,651],[98,614],[78,576],[63,535],[53,492]
  ]],
  'assets/mirror-pair.webp': [709,950,[
    ...circle(357,509,347,351).slice(26,128),
    ...circle(357,509,347,351).slice(0,9),
    ...circle(566,740,140,143).slice(115),
    ...circle(566,740,140,143).slice(0,49)
  ]]
};

export function profile(src) {
  const source = profiles[src];
  if (!source) return null; // New owner photos retain their full aspect ratio.
  const [width, height, outline] = source;
  const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys);
  const w = Math.max(...xs) - left, h = Math.max(...ys) - top;
  const points = outline.map(([x,y]) => [(x-left)/w-.5, (y-top)/h-.5]);
  const clip = 'polygon(' + points.map(([x,y]) =>
    ((x+.5)*100).toFixed(3)+'% '+((y+.5)*100).toFixed(3)+'%').join(',') + ')';
  const crop = {left:-left/w*100+'%', top:-top/h*100+'%', width:width/w*100+'%', height:height/h*100+'%'};
  return {points, clip, crop, uv:[left/width,top/height,w/width,h/height], ratio:w/h};
}
