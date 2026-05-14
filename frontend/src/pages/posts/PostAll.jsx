import { CATEGORY_OPTIONS, getCategoryLabel } from "@/constants/category"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { useState, useEffect } from "react"
import "./PostPagesAll.scss"
import { getPosts } from "@/api/post.api"
import { useNavigate } from "react-router-dom"
import useFilteredPosts from "../../hooks/useFilteredPosts"
import PostTag from "@/components/posts/PostTag"

const PostAll = () => {
  const [selectedCat, setSelectedCat] = useState("전체")
  const [searchKeyword, setSearchKeyword] = useState("")
  const [posts, setPosts] = useState([])
  const [fetchError, setFetchError] = useState("")
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 9

  useEffect(() => {
    setFetchError("")
    const fetchPosts = async () => {
      try {
        const response = await getPosts()
        const rawPosts = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : []
        const mappedPosts = (rawPosts || []).map((post) => ({
          id: post.id,
          category: post.category,
          title: post.title,
          content: post.content,
          tags: post.tags || [],
          thumbnail: post.imageUrl || ""
        }))
        setPosts(mappedPosts)
      } catch (error) {
        setFetchError(error?.response?.data?.message || error.message || "게시글 조회 실패")
        setPosts([])
      }
    }
    fetchPosts()
  }, [])

  const filteredPosts = useFilteredPosts(posts, selectedCat, searchKeyword)

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCat, searchKeyword])

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentPosts = filteredPosts.slice(startIndex, startIndex + itemsPerPage)
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <section className="page post-section post-all">
      <div className="inner">
        <div className="postall-top">
          <div>
            <span className="postall-title">전체 게시글</span>
            <span className="postall-count">{filteredPosts.length}개</span>
          </div>
          <Button text="+ 새 조각" className="primary" onClick={() => navigate("/app/posts/new")} />
        </div>

        <div className="input-post">
          <Input
            placeholder="어떤 하루를 찾고 있나요?"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>

        <div className="category-filter-wrap">
          <span
            className={"cat-item" + (selectedCat === "전체" ? " cat-item--active" : "")}
            onClick={() => setSelectedCat("전체")}
          >전체</span>
          {CATEGORY_OPTIONS.map((opt) => (
            <span
              key={opt.value}
              className={"cat-item" + (selectedCat === opt.value ? " cat-item--active" : "")}
              onClick={() => setSelectedCat(opt.value)}
            >{opt.label}</span>
          ))}
        </div>

        {currentPosts.length > 0 ? (
          <div className="polaroid-grid">
            {currentPosts.map((post, idx) => (
              <div
                className={"polaroid-grid-card polaroid-grid-card--r" + (idx % 5)}
                key={post.id}
                onClick={() => navigate("/app/posts/" + post.id)}
              >
                <div className="polaroid-grid-card__img">
                  {post.thumbnail ? (
                    <img src={post.thumbnail} alt={post.title} />
                  ) : (
                    <div className="polaroid-grid-card__placeholder">
                      <span style={{fontSize:"1.5rem",opacity:0.3}}>📷</span>
                      <span>사진을 기다리는 중</span>
                    </div>
                  )}
                </div>
                <div className="polaroid-grid-card__body">
                  <div className="polaroid-grid-card__title">{post.title}</div>
                  <div className="polaroid-grid-card__cat">{getCategoryLabel(post.category)}</div>
                  <div className="polaroid-grid-card__tags">
                    {(post.tags || []).slice(0, 3).map((tag, i) => (
                      <PostTag tag={tag} key={i} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="cl-empty">게시글이 없습니다.</div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="pagination__btn"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >←</button>
            <ul className="pagination__pages">
              {pageNumbers.map((page) => (
                <li
                  key={page}
                  className={"pagination__page" + (currentPage === page ? " pagination__page--active" : "")}
                  onClick={() => setCurrentPage(page)}
                >{page}</li>
              ))}
            </ul>
            <button
              className="pagination__btn"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >→</button>
          </div>
        )}
      </div>
    </section>
  )
}

export default PostAll
