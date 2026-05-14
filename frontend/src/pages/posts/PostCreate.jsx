import React, { useRef, useState } from 'react'
import './PostCreateEdit.scss'
import './PostPagesAll.scss'
import { useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { CATEGORY_OPTIONS } from '@/constants/category'
import PostTag from '@/components/posts/PostTag'
import { createPost } from '@/api/post.api'
import { uploadImage } from '@/api/file.api'
import Toast from '@/components/ui/Toast'
import { createTag, deleteTag } from '@/api/tag.api'

const PostCreate = () => {
  const navigate = useNavigate()
  const [category, setCategory] = useState('DAILY')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState([])
  const fileInputRef = useRef(null)
  const [tagInput, setTagInput] = useState('')
  const [isAddingTag, setIsAddingTag] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'error' })

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }

  const [imageUrl, setImageUrl] = useState(null)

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
      setTags((prev) => {
        if (prev.some((t) => t.id === created.id || t.label === created.label)) {
          return prev
        }
        return [...prev, { id: created.id, label: created.label }]
      })
      setTagInput('')
    } catch (error) {
      console.error(error)
      const message = error?.response?.data?.message || '태그 추가 실패'
      showToast(message)
    } finally {
      setIsAddingTag(false)
    }
  }

  const handleKenEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleRemoveTag = async (tag) => {
    try {
      await deleteTag(tag.id)
      setTags((prev) => prev.filter((t) => t.id !== tag.id))
    } catch (error) {
      console.error(error)
      const message = error?.response?.data?.message || '태그 삭제 실패'
      showToast(message)
    }
  }

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const presigned = await uploadImage(file)
      setImageUrl(presigned.fileName)
    } catch (error) {
      console.error('이미지 업로드 실패', error)
    } finally {
      e.target.value = ''
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      showToast('제목을 입력하세요')
      return
    }
    if (!content.trim()) {
      showToast('내용을 입력하세요')
      return
    }
    try {
      setIsSaving(true)
      const payload = {
        category,
        title,
        content,
        imageUrl,
        tags: tags.map((t) => t.label)
      }
      await createPost(payload)
      navigate('/app')
    } catch (error) {
      console.error('메세지 저장 실패', error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="page post-section post-create">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="inner">
        <form onSubmit={handleSave} className="post-form">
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
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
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
                      <PostTag
                        tag={t.label}
                        onClick={() => handleRemoveTag(t)}
                        key={t.id}
                      />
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
                <Button
                  type="button"
                  text="취소하기"
                  className="cancel"
                  onClick={() => navigate(-1)}
                />
                <Button
                  type="submit"
                  text="저장하기"
                  className="save"
                />
              </div>
            </div>

          </div>
        </form>
      </div>
    </section>
  )
}

export default PostCreate
