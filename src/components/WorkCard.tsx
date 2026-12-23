interface WorkCardProps {
  title: string
  image: string
}

export const WorkCard = ({ title, image }: WorkCardProps) => (
  <article className="Work-card">
    {/*
      `<picture>` keeps React from adding `<link rel="preload">` for the image. Such links make browsers request
      all images early, and shift the layout where they become siblings of spaced elements. `loading="lazy"` or
      `fetchPriority="low"` prevent them too, but `<picture>` is the only way that doesn't change how the image loads.
    */}
    <picture>
      <img className="Work-card__image" src={image} alt={title} />
    </picture>
  </article>
)
