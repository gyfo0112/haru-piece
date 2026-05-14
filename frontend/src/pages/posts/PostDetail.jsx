import React, { useEffect, useState } from 'react'
import { getPostById, deletePost } from '@/api/post.api'
import PostTag from '@/components/posts/PostTag'
import { getCategoryLabel } from '@/constants/category'
import Toast from '@/components/ui/Toast'
import './PostPagesAll.scss'
import { useNavigate, useParams } from 'react-router-dom'

const PostDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState({ message: '', type: 'error' })

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await getPostById(Number(id))
        setPost({ ...data })
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchPost()
  }, [id])

  if (loading) return (
    <section className="page post-section post-detail">
      <div className="inner" style={{textAlign:'center',padding:'4rem',color:'#8D6E63'}}>
        불러오는 중...
      </div>
    </section>
  )

  if (!post) return (
    <section className="page post-section post-detail">
      <div className="inner" style={{textAlign:'center',padding:'4rem',color:'#8D6E63'}}>
        게시글을 찾을 수 없습니다.
      </div>
    </section>
  )

  const handlePostDelete = async () => {
    if (confirm('게시글을 정말 삭제하시겠습니까?')) {
      try {
        await deletePost(id)
        navigate('/app', { replace: true })
      } catch (error) {
        showToast('게시글 삭제 중 오류가 발생했습니다.')
      }
    }
  }

  const formatDate = () => {
    const d = post.createdAt ? new Date(post.createdAt) : new Date()
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
    return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()
  }

  return (
    <section className="page post-section post-detail">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="inner">
        <button className="detail-back" onClick={() => navigate(-1)}>← 뒤로가기</button>

        <div className="diary-page">
          <div className="diary-page__date">{formatDate()}</div>
          <div className="diary-page__cat">{getCategoryLabel(post.category)}</div>
          <div className="diary-page__title">{post.title}</div>

          {post.imageUrl && (
            <div className="diary-page__img-wrap">
              <img src={post.imageUrl} alt={post.title} />
            </div>
          )}

          <div className="diary-page__content">{post.content}</div>

          <div className="diary-page__tags">
            {(post.tags || []).map((tag, i) => (
              <PostTag tag={tag} key={i} />
            ))}
          </div>
        </div>

        <div className="detail-actions">
          <button className="detail-btn detail-btn--delete" onClick={handlePostDelete}>
            삭제하기
          </button>
          <button className="detail-btn detail-btn--edit" onClick={() => navigate('/app/posts/' + id + '/edit')}>
            수정하기
          </button>
        </div>
      </div>
    </section>
  )
}

export default PostDetail
