// 自包含的矢量封面让演示页在离线环境中也能完整呈现；真实搜索结果仍展示后端返回的封面。
const palettes = [
  ['#ffd38a', '#ff7d75', '#4d426b', '#211d38'],
  ['#8fd3f4', '#84fab0', '#285a73', '#163545'],
  ['#ffcad4', '#f4acb7', '#74465a', '#392d3c'],
  ['#b9c6ff', '#ffb5a7', '#7a4f78', '#312e52'],
  ['#f6d365', '#fda085', '#784b54', '#312a43'],
  ['#a1c4fd', '#c2e9fb', '#366481', '#17364d'],
  ['#d4fc79', '#96e6a1', '#3c7650', '#1d4133'],
  ['#fccb90', '#d57eeb', '#75466e', '#2f2944']
]

const svgData = svg => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`

const img = id => {
  const index = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % palettes.length
  const [skyA, skyB, hill, dark] = palettes[index]
  const sunX = 110 + (index * 73) % 570
  const treeX = 80 + (index * 91) % 570
  const windows = Array.from({ length: 18 }, (_, i) => {
    const x = 60 + (i % 6) * 115
    const y = 520 + Math.floor(i / 6) * 75
    return `<rect x="${x}" y="${y}" width="44" height="26" rx="4" fill="${i % 3 ? skyA : '#fff'}" opacity=".8"/>`
  }).join('')

  return svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${skyA}"/><stop offset="1" stop-color="${skyB}"/></linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${skyB}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="800" height="1000" fill="url(#sky)"/>
    <circle cx="${sunX}" cy="250" r="82" fill="#fff7cf" opacity=".88"/>
    <g fill="#fff" opacity=".42" filter="url(#blur)"><ellipse cx="200" cy="160" rx="150" ry="38"/><ellipse cx="590" cy="320" rx="180" ry="44"/></g>
    <path d="M0 540 120 400 260 530 405 350 560 500 680 390 800 520V700H0Z" fill="${hill}" opacity=".75"/>
    <path d="M0 620 180 500 340 620 510 470 800 650V780H0Z" fill="${dark}" opacity=".82"/>
    <path d="M0 650 Q210 590 410 680T800 640V1000H0Z" fill="url(#water)"/>
    <path d="M0 760 Q180 700 350 780T800 730" fill="none" stroke="#fff" stroke-width="13" opacity=".3"/>
    <g transform="translate(${treeX} 510)" fill="${dark}"><rect x="-10" width="20" height="330" rx="8"/><circle cy="-10" r="85"/><circle cx="-55" cy="25" r="58"/><circle cx="58" cy="24" r="64"/></g>
    <g transform="translate(70 0)" opacity=".72">${windows}</g>
    <path d="M0 900 Q190 820 360 910T800 880V1000H0Z" fill="${dark}"/>
    <circle cx="700" cy="125" r="18" fill="#fff" opacity=".5"/><circle cx="660" cy="88" r="8" fill="#fff" opacity=".65"/>
  </svg>`)
}

export const categories = ['全部', '穿搭', '美食', '彩妆', '影视', '职场', '情感', '家居', '游戏', '旅行', '健身']

export const demoNotes = [
  {
    id: -1, type: 0, category: '旅行', title: '天气好的话要多出门走走呀',
    content: '今天的落日真美～\n#落日 #广州 #出门走走', creatorId: 101, creatorName: 'Tse12345699',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Green', cover: img('photo-1470770841072-f978cf4d019e'), ratio: 'tall', likeTotal: 128, commentTotal: 18,
    images: [img('photo-1470770841072-f978cf4d019e', 1200)], updateTime: '2026-08-18 19:26:00'
  },
  {
    id: -2, type: 0, category: '旅行', title: '加州—与日落来一场烂漫的邂逅',
    content: '最近喜欢上了加州的日落。耳机里放着喜欢的歌，慢慢走过海边，晚风刚刚好。\n#日落 #风景 #旅行', creatorId: 101, creatorName: 'Tse12345699',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Green', cover: img('photo-1519608487953-e999c86e7455'), ratio: 'wide', likeTotal: 276, commentTotal: 31,
    images: [img('photo-1519608487953-e999c86e7455', 1200), img('photo-1500530855697-b586d89ba3ee', 1200)], updateTime: '2026-08-17 18:42:00'
  },
  {
    id: -3, type: 0, category: '彩妆', title: '夏日元气感头像，你确定不用吗',
    content: '一眼心动的夏日配色，粉色蝴蝶结真的很适合做头像！\n#头像 #夏日 #可爱', creatorId: 102, creatorName: '社区同学',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Mimi', cover: img('photo-1578632767115-351597cf2477'), ratio: 'wide', likeTotal: 932, commentTotal: 64,
    images: [img('photo-1578632767115-351597cf2477', 1200)], updateTime: '2026-08-16 12:03:00'
  },
  {
    id: -4, type: 1, category: '职场', title: '自律一年后，我变成了自己喜欢的样子',
    content: '把每天真正想完成的三件事写下来，时间久了，生活真的会悄悄发生变化。\n#自律 #成长', creatorId: 103, creatorName: '认真生活的阿梨',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Lily', cover: img('photo-1522202176988-66273c2fd55f'), ratio: 'tall', likeTotal: 508, commentTotal: 42,
    images: [img('photo-1522202176988-66273c2fd55f', 1200)], updateTime: '2026-08-15 21:12:00'
  },
  {
    id: -5, type: 0, category: '家居', title: '谁懂这一刻的含金量啊！',
    content: '终于把工作区收拾成了理想的样子，坐下来就不想走。\n#桌搭 #居家 #工作区', creatorId: 104, creatorName: '森屿',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Sen', cover: img('photo-1497366754035-f200968a6e72'), ratio: 'wide', likeTotal: 421, commentTotal: 36,
    images: [img('photo-1497366754035-f200968a6e72', 1200)], updateTime: '2026-08-14 10:08:00'
  },
  {
    id: -6, type: 0, category: '美食', title: '审美积累｜周末市集随手拍',
    content: '花、水果、旧街道，还有不着急赶路的人。周末就该这样慢慢度过。\n#市集 #摄影 #周末', creatorId: 105, creatorName: '大橘观察员',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Orange', cover: img('photo-1488459716781-31db52582fe9'), ratio: 'tall', likeTotal: 189, commentTotal: 12,
    images: [img('photo-1488459716781-31db52582fe9', 1200)], updateTime: '2026-08-13 16:20:00'
  },
  {
    id: -7, type: 0, category: '彩妆', title: '气质绝佳，清透感妆容分享',
    content: '底妆越轻薄越好看，今天的重点是自然眉和干净的眼妆。\n#妆容 #氛围感', creatorId: 106, creatorName: '白桃乌龙',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Peach', cover: img('photo-1494790108377-be9c29b29330'), ratio: 'wide', likeTotal: 683, commentTotal: 51,
    images: [img('photo-1494790108377-be9c29b29330', 1200)], updateTime: '2026-08-12 09:45:00'
  },
  {
    id: -8, type: 0, category: '校园', title: '跟你交换手机里关于青春的照片',
    content: '放学后篮球场上的光，好像永远停在了那个夏天。\n#青春 #校园 #夏天', creatorId: 107, creatorName: '一颗汽水糖',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Soda', cover: img('photo-1546519638-68e109498ffc'), ratio: 'tall', likeTotal: 344, commentTotal: 27,
    images: [img('photo-1546519638-68e109498ffc', 1200)], updateTime: '2026-08-11 18:33:00'
  },
  {
    id: -9, type: 0, category: '旅行', title: '以为桂林已经很美了，直到我去了这里',
    content: '穿过洞口的那一刻，眼前忽然开阔。山野的风会把所有疲惫吹走。\n#旅行 #山野', creatorId: 108, creatorName: '去野吧',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Wild', cover: img('photo-1464822759023-fed622ff2c3b'), ratio: 'wide', likeTotal: 599, commentTotal: 48,
    images: [img('photo-1464822759023-fed622ff2c3b', 1200)], updateTime: '2026-08-10 13:16:00'
  },
  {
    id: -10, type: 0, category: '穿搭', title: '一会儿春天见',
    content: '把温柔的颜色穿在身上，等风来，也等花开。\n#春日穿搭 #氛围感', creatorId: 109, creatorName: '云朵收藏家',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Cloud', cover: img('photo-1534528741775-53994a69daeb'), ratio: 'tall', likeTotal: 247, commentTotal: 22,
    images: [img('photo-1534528741775-53994a69daeb', 1200)], updateTime: '2026-08-09 15:52:00'
  },
  {
    id: -11, type: 0, category: '影视', title: '最喜欢的壁纸，像住进动画里',
    content: '绿色、阳光和安静的小屋，今天也要有好心情。\n#壁纸 #治愈', creatorId: 110, creatorName: '栗子星球',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Chestnut', cover: img('photo-1441974231531-c6227db76b6e'), ratio: 'tall', likeTotal: 716, commentTotal: 89,
    images: [img('photo-1441974231531-c6227db76b6e', 1200)], updateTime: '2026-08-08 08:28:00'
  },
  {
    id: -12, type: 1, category: '健身', title: '傍晚慢跑 5km，重新找回状态',
    content: '不追配速，只去感受呼吸和风。完成比完美更重要。\n#跑步 #运动打卡', creatorId: 111, creatorName: '今天也动了',
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Move', cover: img('photo-1552674605-db6ffd4facb5'), ratio: 'tall', likeTotal: 156, commentTotal: 14,
    images: [img('photo-1552674605-db6ffd4facb5', 1200)], updateTime: '2026-08-07 20:01:00'
  }
]

export const demoComments = [
  { commentId: -1, userId: 201, avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Rain', nickname: '小雨不打伞', content: '太治愈了，已经收藏进周末计划！', createTime: '2小时前', likeTotal: 12 },
  { commentId: -2, userId: 202, avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Moon', nickname: '月亮邮差', content: '这个色调真的好舒服～', createTime: '昨天 21:08', likeTotal: 8 }
]
