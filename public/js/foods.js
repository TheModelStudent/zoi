/* ===========================================================
   Zoi — approximate food database (per serving)
   region: 'in' (Indian) | 'de' (German / store)
   kcal = calories per serving, p = protein grams per serving
   Values are approximate, for rough daily tracking.
   =========================================================== */
const FOOD_DB = [
  // ---------- Indian ----------
  { name:'Roti / Chapati', serv:'1 piece', kcal:104, p:3, region:'in', icon:'leaf' },
  { name:'Plain rice', serv:'1 cup cooked', kcal:205, p:4, region:'in', icon:'leaf' },
  { name:'Dal (lentils)', serv:'1 cup', kcal:230, p:14, region:'in', icon:'leaf' },
  { name:'Rajma (kidney beans)', serv:'1 cup', kcal:225, p:13, region:'in', icon:'leaf' },
  { name:'Chana masala', serv:'1 cup', kcal:270, p:12, region:'in', icon:'leaf' },
  { name:'Paneer', serv:'100 g', kcal:265, p:18, region:'in', icon:'leaf' },
  { name:'Palak paneer', serv:'1 cup', kcal:300, p:14, region:'in', icon:'leaf' },
  { name:'Curd / Dahi', serv:'1 cup', kcal:150, p:8, region:'in', icon:'droplet' },
  { name:'Idli', serv:'2 pieces', kcal:140, p:5, region:'in', icon:'leaf' },
  { name:'Dosa (plain)', serv:'1 piece', kcal:170, p:4, region:'in', icon:'leaf' },
  { name:'Masala dosa', serv:'1 piece', kcal:290, p:6, region:'in', icon:'leaf' },
  { name:'Poha', serv:'1 plate', kcal:250, p:5, region:'in', icon:'leaf' },
  { name:'Upma', serv:'1 plate', kcal:250, p:6, region:'in', icon:'leaf' },
  { name:'Paratha (plain)', serv:'1 piece', kcal:260, p:5, region:'in', icon:'leaf' },
  { name:'Aloo paratha', serv:'1 piece', kcal:300, p:6, region:'in', icon:'leaf' },
  { name:'Chicken curry', serv:'1 cup', kcal:290, p:25, region:'in', icon:'dumbbell' },
  { name:'Butter chicken', serv:'1 cup', kcal:440, p:30, region:'in', icon:'dumbbell' },
  { name:'Veg biryani', serv:'1 cup', kcal:240, p:6, region:'in', icon:'leaf' },
  { name:'Chicken biryani', serv:'1 cup', kcal:290, p:18, region:'in', icon:'dumbbell' },
  { name:'Samosa', serv:'1 piece', kcal:260, p:4, region:'in', icon:'leaf' },
  { name:'Naan', serv:'1 piece', kcal:260, p:9, region:'in', icon:'leaf' },
  { name:'Khichdi', serv:'1 cup', kcal:200, p:7, region:'in', icon:'leaf' },
  { name:'Lassi (sweet)', serv:'1 glass', kcal:220, p:8, region:'in', icon:'droplet' },
  { name:'Gulab jamun', serv:'1 piece', kcal:150, p:2, region:'in', icon:'heart' },
  { name:'Masala chai', serv:'1 cup', kcal:105, p:3, region:'in', icon:'coffee' },
  { name:'Boiled egg', serv:'1 egg', kcal:78, p:6, region:'in', icon:'dumbbell' },
  { name:'Milk (full fat)', serv:'1 cup', kcal:150, p:8, region:'in', icon:'droplet' },

  // ---------- German / store ----------
  { name:'Brötchen (roll)', serv:'1 roll', kcal:140, p:5, region:'de', icon:'leaf' },
  { name:'Vollkornbrot', serv:'1 slice', kcal:90, p:4, region:'de', icon:'leaf' },
  { name:'Butter', serv:'10 g', kcal:72, p:0, region:'de', icon:'leaf' },
  { name:'Käse (Gouda)', serv:'1 slice', kcal:80, p:6, region:'de', icon:'leaf' },
  { name:'Quark (low fat)', serv:'100 g', kcal:67, p:12, region:'de', icon:'dumbbell' },
  { name:'Skyr', serv:'150 g', kcal:95, p:17, region:'de', icon:'dumbbell' },
  { name:'Joghurt natur', serv:'150 g', kcal:90, p:6, region:'de', icon:'droplet' },
  { name:'Müsli', serv:'50 g', kcal:190, p:5, region:'de', icon:'leaf' },
  { name:'Haferflocken (oats)', serv:'50 g', kcal:185, p:6, region:'de', icon:'leaf' },
  { name:'Brezel (pretzel)', serv:'1 piece', kcal:230, p:7, region:'de', icon:'leaf' },
  { name:'Bratwurst', serv:'1 sausage', kcal:280, p:12, region:'de', icon:'dumbbell' },
  { name:'Currywurst', serv:'1 portion', kcal:430, p:15, region:'de', icon:'dumbbell' },
  { name:'Leberkäse', serv:'1 slice', kcal:230, p:11, region:'de', icon:'dumbbell' },
  { name:'Schnitzel', serv:'1 piece', kcal:430, p:30, region:'de', icon:'dumbbell' },
  { name:'Frikadelle', serv:'1 piece', kcal:230, p:15, region:'de', icon:'dumbbell' },
  { name:'Spätzle', serv:'1 cup', kcal:310, p:10, region:'de', icon:'leaf' },
  { name:'Kartoffeln (potatoes)', serv:'100 g', kcal:87, p:2, region:'de', icon:'leaf' },
  { name:'Sauerkraut', serv:'100 g', kcal:20, p:1, region:'de', icon:'leaf' },
  { name:'Döner kebab', serv:'1 wrap', kcal:600, p:35, region:'de', icon:'dumbbell' },
  { name:'Chicken breast', serv:'100 g', kcal:165, p:31, region:'de', icon:'dumbbell' },
  { name:'Lachs (salmon)', serv:'100 g', kcal:208, p:20, region:'de', icon:'dumbbell' },
  { name:'Whey protein', serv:'1 scoop (30 g)', kcal:120, p:24, region:'de', icon:'dumbbell' },
  { name:'Protein bar', serv:'1 bar', kcal:200, p:20, region:'de', icon:'dumbbell' },
  { name:'Banana', serv:'1 medium', kcal:105, p:1, region:'de', icon:'apple' },
  { name:'Apple', serv:'1 medium', kcal:95, p:0, region:'de', icon:'apple' },
  { name:'Milch (milk)', serv:'1 glass', kcal:120, p:7, region:'de', icon:'droplet' },
  { name:'Eier (egg)', serv:'1 egg', kcal:78, p:6, region:'de', icon:'dumbbell' }
];
window.FOOD_DB = FOOD_DB;
