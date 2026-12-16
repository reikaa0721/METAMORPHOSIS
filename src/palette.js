export const titles = [
 ['浮世绘','Ukiyo-e'],['水墨','Ink Wash'],['印象派油画','Impressionism'],['铅笔素描','Pencil Sketch'],
 ['像素艺术','Pixel Art'],['立体剪纸','Papercut'],['日式赛璐璐','Cel Animation'],['彩绘玻璃','Stained Glass'],
 ['工程蓝图','Blueprint'],['黏土动画','Claymation'],['铜版雕刻','Engraving'],['电影写实','Cinematic']
]
const keys='ink dark mid light paper gold red shade wood green leaf pink blush water sky'.split(' ')
export const palettes=[
 '132d37 214350 45777a 90b5a4 fff0cd efb462 d74229 882e28 975338 536b50 9a9c52 ea8278 ffd3af 398e94 197181',
 '1b2022 393f40 747e7a b6bbb2 f8f5e5 c7bfae ab3528 532f2a 71665c 59615a 959b86 c2b6ab eee7d6 b7c5bf c3cdcb',
 '293569 434a87 5795a2 86c8be fff4bd ffbc4f ff6546 a13956 b85644 31796b bfc959 ee839e ffc4be 489db7 62acda',
 '353437 635f59 afaba5 dcd8d0 f6f2e8 e8e5de a09a91 605956 a09992 a3a29e d3d1c8 c9c4bc f7f3ee d8d6ce eeece3',
 '1c1441 382060 5e4497 b788ca ffe1ac ffad46 ff426d 922463 a73a69 353572 916db2 ec629e ffb297 5c46a4 9758aa',
 '102c46 0e4e63 1e878b 67bdb1 fff0cc ffc344 f1593a 9b2833 c05839 00736b 7db258 f2847c ffd4af 219ca0 21b9bc',
 '162952 284978 528694 9fdaca fffbe2 ffc33b f03c27 922c41 b66043 267358 95ca4b ff90b7 ffd4df 1da4c1 2995eb',
 '161526 283778 077c9d 77e8d8 fffabb ffb122 f43320 a31143 d06920 067867 bcce2d ef406e ffb884 067da3 1356a3',
 'adebff 225693 1c5192 184680 123b6a 96e5f9 225893 163b72 214a80 113869 225189 215489 32609b 123f74 124171',
 '46354a 405673 679da4 a9d9d4 fff4d5 ffb93c e54933 952e2e 99563a 4d905e a6cc61 f58791 ffd9cb 52aebe 87c6db',
 '36241d 604333 976746 cda378 ffe6b6 e8bb87 b57846 633824 895239 895d40 c09460 dca471 f8d7a5 c29870 dfb78e',
 '141526 232338 473e58 8e7281 ffe1af ffa742 b73328 531927 603030 272939 70503e ba5867 f89770 47405e 865776'
].map(line=>Object.fromEntries(line.split(' ').map((v,i)=>[keys[i],'#'+v])))
export function rng(seed) {
 return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
