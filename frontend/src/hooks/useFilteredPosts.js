import { useMemo } from "react"

const useFilteredPosts = (posts, selectedCategory, searchKeyword) => {
  return useMemo(() => {
    const keyword = searchKeyword.toLowerCase().trim()

    const filteredByCat =
      selectedCategory === "전체"
        ? posts
        : posts.filter((post) => post.category === selectedCategory)

    const filtered = filteredByCat.filter((post) => {
      if (!keyword) return true
      return (
        post.title.toLowerCase().includes(keyword) ||
        post.content.toLowerCase().includes(keyword)
      )
    })

    return filtered
  }, [posts, selectedCategory, searchKeyword])
}

export default useFilteredPosts
