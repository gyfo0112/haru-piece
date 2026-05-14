export const CATEGORY_OPTIONS=[
    {label:'일상',value:'DAILY'},
    {label:'취미',value:'HOBBY'},
    {label:'여행',value:'TRAVEL'},
    {label:'업무',value:'WORK'},
    {label:'공부',value:'STUDY'},
    {label:'기타',value:'ETC'}
]
export const CATEGORY_LABEL_MAP = {
  DAILY: '일상',
  HOBBY: '취미',
  TRAVEL: '여행',
  WORK: '업무',
  STUDY: '공부',
  ETC: '기타'
}

export const getCategoryLabel = (value) => {
  return CATEGORY_LABEL_MAP[value] || value || ''
}
