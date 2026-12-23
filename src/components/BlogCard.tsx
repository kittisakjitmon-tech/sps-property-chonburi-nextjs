import Link from 'next/link';
import OptimizedImage from '@/components/OptimizedImage';
import { getBlogPath } from '@/lib/blogSlug';
import { thaiDate, type BlogCardData } from '@/lib/blogData';

export default function BlogCard({ blog, eager = false, excerpt = false, heading: Heading = 'h3' }: {
  blog: BlogCardData;
  eager?: boolean;
  excerpt?: boolean;
  heading?: 'h2' | 'h3';
}) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[20px] bg-mist">
        {blog.image && (
          <OptimizedImage
            src={blog.image}
            alt=""
            fill
            {...(eager ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 390px"
            className="tile-zoom object-cover"
          />
        )}
      </div>
      <Heading className="m-0 pt-4 text-[17px] font-medium leading-snug text-pretty text-ink">
        <Link href={getBlogPath(blog)} className="text-ink no-underline after:absolute after:inset-0 after:content-[''] group-hover:text-blue-900">{blog.title}</Link>
      </Heading>
      {excerpt && <p className="m-0 mt-2 line-clamp-2 text-[15px] leading-relaxed text-slate-ink">{blog.excerpt}</p>}
      {blog.createdAt && <time dateTime={blog.createdAt} className="mt-2 text-sm text-slate-ink">{thaiDate(blog.createdAt)}</time>}
    </article>
  );
}
