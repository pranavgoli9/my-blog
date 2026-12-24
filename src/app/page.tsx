import Link from "next/link";
import AboutToggle from "./AboutToggle";

export default function HomePage() {
  return (
    <div className="home">
      <AboutToggle>
        <p>
          I study economics (major) and computer science (minor) at Penn. After graduation, I'm joining Evercore's M&A team in New
          York. I enjoy reading, playing video games &amp; poker, watching Tottenham Hotspur, and trying new
          restaurants. I welcome any feedback and discussion: reach out at{" "}
          <a href="mailto:pgoli@sas.upenn.edu">pgoli@sas.upenn.edu</a>.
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
