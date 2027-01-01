interface FooterProps {
  href: string;
  text: string;
}
function Footer({ href, text }: FooterProps) {
  return (
    <footer>
      Copyright {new Date().getFullYear()} <a href={href}>{text}</a>
    </footer>
  );
}

export { Footer };
