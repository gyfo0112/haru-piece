import React from 'react'
import { Link } from 'react-router-dom'
import PostTag from './PostTag'

const PostCard = ({ post }) => {
    return (
        <Link to={`/app/posts/${post.id}`} className='post-card'>
            <article>
                <div className="post-card-body">
                    <p className='post-category'>{post.category}</p>
                    <h3 className='post-title'>{post.title}</h3>
                    <p className='post-content'>{post.content}</p>
                    <div className="tags">
                        {(post.tags || []).map((tag, i) => (
                            <PostTag key={i} tag={tag} />
                        ))}
                    </div>
                </div>
                <div className="img-wrap">
                    {post.thumbnail ? (
                        <img src={post.thumbnail} alt={post.title} />
                    ) : (
                        <div className="img-placeholder">
                            <span style={{fontSize:'2rem',opacity:0.3}}>📷</span>
                            <span className="img-placeholder-text">사진을 기다리는 중</span>
                        </div>
                    )}
                </div>
            </article>
        </Link>
    )
}

export default PostCard
