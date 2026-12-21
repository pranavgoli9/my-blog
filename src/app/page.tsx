import Link from "next/link";
import AboutToggle from "./AboutToggle";

export default function HomePage() {
  return (
    <div className="home">
      <AboutToggle>
        <p>
          I study Economics and CS at Penn and am interested in public markets. After graduation, I'm joining
          Evercore's M&A team in New York. I enjoy reading, watching soccer, and playing poker and chess. Here,
          you'll find some of my thoughts, pitches, and other writing. Please reach out with any comments: I
          welcome feedback and discussion!
        </p>
      </AboutToggle>

      <nav className="homeMenu" aria-label="Primary">
        <Link className="homeMenuLink" href="/pitches">
          Pitches
        </Link>
        <Link className="homeMenuLink" href="/posts">
          Writing
        </Link>
        <Link className="homeMenuLink" href="/reading-list">
          Reading
        </Link>
      </nav>
    </div>
  );
}
