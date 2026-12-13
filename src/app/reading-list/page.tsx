import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import Bookshelf from "./Bookshelf";
import { withCover } from "@/lib/covers";
export const dynamic = "force-static";
type Book = {
  title: string;
  author: string;
  cover?: string;
  color?: string;
};
type Section = {
  label: string;
  subtitle?: string;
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
  const currentBooks = current ? await Promise.all(current.books.map(withCover)) : [];
  return (
    <>
      <header className="listHeader readingPageHeader">
        <h1>Reading List</h1>
        <p className="bio">Some books I've recently read, and the ones I currently plan on reading</p>
      </header>
      {sections.map((section) => (
        <section key={section.label} className="section">
          <h2 className="readingSectionLabel">
            {section.label} ({section.books.length})
          </h2>
          {section.subtitle && <p className="metaLine">{section.subtitle}</p>}
          {section.label === "Currently Reading" && (
            <div className="coverRow">
              {currentBooks.map((book, i) => (
                <div
                  key={`${book.title}-${i}`}
                  className="coverCard"
                  style={{ background: book.color ?? "#24364f" }}
                  title={`${book.title} by ${book.author}`}
                >
                  <span className="coverCardTitle">{book.title}</span>
                  <span className="coverCardAuthor">{book.author}</span>
                  {book.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={book.cover} alt={`Cover of ${book.title}`} className="bookCoverImg" />
                  )}
                </div>
              ))}
            </div>
          )}
          {section.label === "Completed" && <Bookshelf books={shelfBooks} />}
          <ul className="list">
            {section.books.map((book, i) => (
              <li key={`${book.title}-${i}`} className="listItem">
                <div className="listItemTitle">
                  <h2>{book.title}</h2>
                </div>
                <p className="metaLine">by {book.author}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
