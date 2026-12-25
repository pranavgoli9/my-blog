import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import Bookshelf from "./Bookshelf";
import ReadingStack from "./ReadingStack";
import { withCover } from "@/lib/covers";
export const dynamic = "force-static";
type Book = {
  title: string;
  author: string;
  cover?: string;
  color?: string;
  pages?: number;
  recommended?: boolean;
};
type Section = {
  label: string;
  subtitle?: string;
  footnote?: string;
  books: Book[];
};
function getReadingList() {
  const filePath = path.join(process.cwd(), "content", "reading-list", "markdown-frontmatter.md");
  const file = fs.readFileSync(filePath, "utf8");
  const { data } = matter(file);
  return data as { title: string; sections: Section[] };
}
export default async function ReadingListPage() {
  const { sections } = getReadingList();
  const completed = sections.find((s) => s.label === "Completed");
  const shelfBooks = completed
    ? await Promise.all(completed.books.map(withCover))
    : [];
  const current = sections.find((s) => s.label === "Currently Reading");
  const stackBooks = current ? await Promise.all(current.books.map(withCover)) : [];
  return (
    <>
      <header className="listHeader readingPageHeader">
        <h1>Reading</h1>
      </header>
      {sections.map((section) => (
        <section key={section.label} className="section">
          <h2 className="readingSectionLabel">
            {section.label} ({section.books.length})
          </h2>
          {section.subtitle && <p className="metaLine">{section.subtitle}</p>}
          {section.label === "Currently Reading" && <ReadingStack books={stackBooks} />}
          {section.label === "Completed" && <Bookshelf books={shelfBooks} />}
          <ul className="list">
            {section.books.map((book, i) => (
              <li key={`${book.title}-${i}`} className="listItem">
                <div className="listItemTitle">
                  <h2>
                    {book.title}
                    {book.recommended && (
                      <span className="recommendedMark" role="img" aria-label=" (recommended)">
                        §
                      </span>
                    )}
                  </h2>
                </div>
                <p className="metaLine">by {book.author}</p>
              </li>
            ))}
          </ul>
          {section.footnote && <p className="readingFootnote">§ {section.footnote}</p>}
        </section>
      ))}
    </>
  );
}
