import React from "react"
import PostTag from "./PostTag"
import "./PostComponentAll.scss"

const TagFilterBar = ({ tags, selectedTag, onChangeTag }) => {
  return (
    <div className="tag-filter">
      {tags.map((tag, i) => (
        <span
          key={i}
          className={"tag-filter__item" + (selectedTag === tag ? " tag-filter__item--active" : "")}
          onClick={() => onChangeTag && onChangeTag(tag)}
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

export default TagFilterBar
