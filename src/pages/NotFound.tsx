import { Seo } from '../components/common/Seo';
import { ButtonLink } from '../components/common/Button';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found | M.F.B LLC" description="The page you were looking for could not be found." noindex />
      <section className="container-site flex min-h-[60vh] flex-col items-start justify-center py-24">
        <p className="eyebrow">Error 404</p>
        <h1 className="h1 mt-4">This page could not be found.</h1>
        <p className="lead mt-5 max-w-xl">The link may be broken or the page may have moved.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink to="/" arrow>
            Back to home
          </ButtonLink>
          <ButtonLink to="/book-a-call" variant="secondary">
            Book a Call
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
