interface FooterProps {
  href: string;
  text: string;
}
function Footer({ href, text }: FooterProps) {
  return (
    <footer>
        Coppyright {new Date().getFullYear()} {text}
    </footer>
  );
}

export { Footer };