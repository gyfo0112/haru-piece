import { useState, useEffect } from "react"
import "./PostPagesAll.scss"
import { getPosts } from "@/api/post.api"
import { useNavigate } from "react-router-dom"
import useFilteredPosts from "../../hooks/useFilteredPosts"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { CATEGORY_OPTIONS, getCategoryLabel } from "@/constants/category"

const PostDashboard = () => {
    const [selectedCat, setSelectedCat] = useState("전체")
    const [searchKeyword, setSearchKeyword] = useState("")
    const [posts, setPosts] = useState([])
    const navigate = useNavigate()
    const [fetchError, setFetchError] = useState("")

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

    // 줄마다 4개씩 나누기
    const chunkPosts = (arr, size) => {
        const result = []
        for (let i = 0; i < arr.length; i += size) {
            result.push(arr.slice(i, i + size))
        }
        return result
    }

    const latestPosts = [...filteredPosts].sort((a, b) => b.id - a.id).slice(0, 8)
    const rows = chunkPosts(latestPosts, 4)

    return (
        <section className="page post-section">
            <div className="inner">
                <div className="cl-top">
                    <div className="cl-info">
                        <span className="cl-title">나의 하루조각</span>
                        <span className="cl-count">{latestPosts.length}장</span>
                    </div>
                    <div style={{display:"flex",gap:"0.5rem"}}>
              <Button text="전체 보기" className="wh" onClick={() => navigate("/app/posts/all")} />
              <Button text="+ 새 조각" className="primary" onClick={() => navigate("/app/posts/new")} />
            </div>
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

                <div className="clothesline-section">
                    {rows.length > 0 ? (
                        rows.map((row, rowIdx) => (
                            <div className="clothesline-row" key={rowIdx}>
                                <div className="clothesline-cards">
                                    {row.map((post) => (
                                        <div
                                            className="polaroid"
                                            key={post.id}
                                            onClick={() => navigate("/app/posts/" + post.id)}
                                        >
                                            <div className="clip" />
                                            <div className="polaroid-img-wrap">
                                                {post.thumbnail ? (
                                                    <img src={post.thumbnail} alt={post.title} />
                                                ) : (
                                                    <div className="polaroid-placeholder"><span style={{fontSize:"1.5rem",opacity:0.3}}>📷</span><span>사진을 기다리는 중</span></div>
                                                )}
                                            </div>
                                            <div className="polaroid-title">{post.title}</div>
                                            <div className="polaroid-date">{getCategoryLabel(post.category) || "memo"}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="cl-empty">아직 조각이 없어요. 첫 하루를 기록해보세요.</div>
                    )}
                </div>


            </div>
        </section>
    )
}

export default PostDashboard
