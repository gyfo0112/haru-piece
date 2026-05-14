const TAG_COLORS = [
  '#F5EDE3',
  '#EDE5D8',
  '#F0E8DA',
  '#E8DFD2',
  '#F2EBE0',
  '#E5DCD0',
  '#EFE6D8',
  '#F3ECE2',
  '#E9E0D4',
  '#F1E9DC',
]

function hashString(s){
    let h = 0
    for(let i = 0; i < s.length; i++){
        h = (h * 33) ^ s.charCodeAt(i)
    }
    return Math.abs(h)
}

export function getTagColor(label){
    if(label == null || label == '') return '#E8E0D5'
    if(label === '전체') return '#E8E0D5'
    const idx = hashString(String(label)) % TAG_COLORS.length
    return TAG_COLORS[idx]
}

export function getRandomColor(label){
    return getTagColor(label ?? '')
}
