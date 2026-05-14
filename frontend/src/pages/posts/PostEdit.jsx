import React, { useEffect, useRef, useState } from 'react'
import './PostCreateEdit.scss'
import './PostPagesAll.scss'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { CATEGORY_OPTIONS } from '@/constants/category'
import PostTag from '@/components/posts/PostTag'
import { getPostById, updatePost } from '@/api/post.api'
import { uploadImage } from '@/api/file.api'
import Toast from '@/components/ui/Toast'
import { createTag, deleteTag } from '@/api/tag.api'

const PostEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [category, setCategory] = useState('DAILY')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState([])
  const fileInputRef = useRef(null)
  const [tagInput, setTagInput] = useState('')
  const [isAddingTag, setIsAddingTag] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [imageUrl, setImageUrl] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [toast, setToast] = useState({ message: '', type: 'error' })

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }

  const loadPostDetail = async () => {
    try {
      setIsLoading(true)
      const res = await getPostById(id)
      const post = res?.data ?? res
      setCategory(post?.category ?? 'DAILY')
      setTitle(post?.title ?? '')
      setContent(post?.content ?? '')
      setImageUrl(post?.imageUrl ?? null)
      const postTags = Array.isArray(post?.tags) ? post.tags : []
      setTags(
        postTags.map((t, index) => ({
          id: t.id ?? `${t.label ?? t.name ?? t}-${index}`,
          label: typeof t === 'string' ? t : t.label ?? t.name
        }))
      )
    } catch (error) {
      console.error(error)
      navigate('/app')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPostDetail()
  }, [id])

  const handleAddTag = async () => {
    const next = tagInput.trim()
    if (!next) return
    if (tags.some((t) => t.label == next)) {
      setTagInput('')
      return
    }
    try {
      setIsAddingTag(true)
      const created = await createTag(next)
      const newTag = created?.data ?? created
      setTags((prev) => {
        if (prev.some((t) => t.id === newTag.id || t.label === newTag.label || t.label === next)) {
          return prev
        }
        return [...prev, { id: newTag.id ?? next, label: newTag.label ?? next }]
      })
      setTagInput('')
    } catch (error) {
      console.error(error)
      showToast(error?.response?.data?.message || '태그 추가 실패')
    } finally {
      setIsAddingTag(false)
    }
  }

  const handleRemoveTag = async (tag) => {
    try {
      if (tag?.id && typeof tag.id !== 'string') {
        await deleteTag(tag.id)
      }
      setTags((prev) => prev.filter((t) => t.id !== tag.id))
    } catch (error) {
      console.error(error)
      showToast(error?.response?.data?.message || '태그 삭제 실패')
    }
  }

  const handleKenEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const res = await uploadImage(file)
      const uploaded = res?.data ?? res
      setImageUrl(uploaded.fileName ?? uploaded.fileUrl ?? uploaded.imageUrl ?? null)
    } catch (error) {
      console.error('이미지 업로드 실패', error)
    } finally {
      e.target.value = ''
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!title.trim()) { showToast('제목을 입력하세요'); return }
    if (!content.trim()) { showToast('내용을 입력하세요'); return }
    try {
      setIsSaving(true)
      const payload = { category, title, content, imageUrl, tags: tags.map((t) => t.label) }
      if (confirm('수정하시겠습니까?')) {
        await updatePost(id, payload)
        navigate('/app')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <section className="page post-section post-edit">
        <div className="inner" style={{textAlign:'center',padding:'4rem',color:'#8D6E63'}}>
          불러오는 중...
        </div>
      </section>
    )
  }

  return (
    <section className="page post-section post-edit">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="inner">
        <form className="post-form" onSubmit={handleUpdate}>
          <div className="post-card">

            {/* 왼쪽: 폴라로이드 사진 */}
            <div className="create-left">
              <div className="create-polaroid">
                <div className={"create-upload" + (imageUrl ? " create-upload--filled" : "")} onClick={() => fileInputRef.current?.click()}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleUploadImage}
                  />
                  {imageUrl ? (
                    <img src={imageUrl} alt="preview" className="create-upload-preview" />
                  ) : (
                    <>
                      <img src="/images/add.svg" alt="img" className="create-upload-icon" />
                      <p className="create-upload-title">사진을 올려주세요</p>
                      <span className="create-upload-desc">클릭하여 업로드</span>
                    </>
                  )}
                </div>
                <div className="create-polaroid-caption">여기에 사진 한 장</div>
              </div>
            </div>

            {/* 오른쪽: 메모 작성 */}
            <div className="create-right">
              <div className="create-field">
                <label className="create-label">카테고리</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option value={opt.value} key={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="create-field">
                <label className="create-label">제목</label>
                <Input
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="제목을 입력하세요"
                />
              </div>

              <div className="create-field">
                <label className="create-label">태그</label>
                <div className="create-tag-box">
                  <div className="tags">
                    {tags.map((t) => (
                      <PostTag tag={t.label} onClick={() => handleRemoveTag(t)} key={t.id} />
                    ))}
                    <input
                      value={tagInput}
                      onKeyDown={handleKenEnter}
                      onChange={(e) => setTagInput(e.target.value)}
                      type="text"
                      className="post-tag-input"
                      placeholder="태그를 입력하세요"
                    />
                    <Button
                      type="button"
                      text="+ 태그 추가"
                      onClick={handleAddTag}
                      className="post-tag-add"
                    />
                  </div>
                </div>
              </div>

              <div className="create-field">
                <label className="create-label">내용</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="create-textarea"
                  placeholder="오늘 하루를 기록해보세요"
                />
              </div>

              <div className="create-actions">
                <Button type="button" text="취소하기" className="cancel" onClick={() => navigate(-1)} />
                <Button type="submit" text="수정하기" className="save" />
              </div>
            </div>

          </div>
        </form>
      </div>
    </section>
  )
}

export default PostEdit
