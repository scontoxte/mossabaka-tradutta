import Link from "next/link";
import { CategoryCard } from "@/components/category-card";
import { GeometricPattern } from "@/components/geometric-pattern";
import { HomeGlance } from "@/components/home-glance";
import {
  ArrowLeftIcon,
  BookIcon,
  ChartIcon,
  LayersIcon,
  SparkIcon,
  TimerIcon,
  TrophyIcon,
} from "@/components/icons";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { CATEGORIES, DATASET_STATS, TOTAL_QUESTIONS } from "@/lib/data";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <GeometricPattern className="hero-pattern" opacity={0.07} />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">مسابقة إسلامية تفاعلية</span>
            <h1 className="hero-title">
              المسابقة السنوية لعام <span className="text-gold">2026</span>
            </h1>
            <p className="hero-subtitle">مدرسة السلام ميتزاكو</p>
            <p className="hero-lead">
              {APP_TAGLINE} — اختبر معرفتك في العقيدة والسيرة والأنبياء والصحابة والقرآن
              والفقه والآداب، بنمط مسابقة مؤقتة أو تدريب فوري، مع نتائج مفصلة ومراجعة كاملة
              للإجابات.
            </p>
            <div className="hero-actions">
              <Link href="/play" className="btn btn--primary btn--lg">
                ابدأ التحدي
                <ArrowLeftIcon className="btn-icon" />
              </Link>
              <Link href="/review" className="btn btn--ghost btn--lg">
                تصفح الأسئلة
              </Link>
            </div>
            <dl className="hero-stats">
              <div className="hero-stat">
                <dt className="hero-stat-label">سؤالًا موثّقًا</dt>
                <dd className="hero-stat-value">{TOTAL_QUESTIONS}</dd>
              </div>
              <div className="hero-stat">
                <dt className="hero-stat-label">قسمًا معرفيًا</dt>
                <dd className="hero-stat-value">{DATASET_STATS.categories}</dd>
              </div>
              <div className="hero-stat">
                <dt className="hero-stat-label">خيارات لكل سؤال</dt>
                <dd className="hero-stat-value">{DATASET_STATS.optionsPerQuestion}</dd>
              </div>
              <div className="hero-stat">
                <dt className="hero-stat-label">نمطا لعب</dt>
                <dd className="hero-stat-value">2</dd>
              </div>
            </dl>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="arch-frame">
              <GeometricPattern className="arch-pattern" opacity={0.22} size={72} />
              <div className="arch-inner">
                <svg className="arch-star" viewBox="0 0 100 100">
                  <g fill="none" stroke="currentColor" strokeWidth="1.3">
                    <rect x="24" y="24" width="52" height="52" rx="3" />
                    <rect x="24" y="24" width="52" height="52" rx="3" transform="rotate(45 50 50)" />
                    <circle cx="50" cy="50" r="18" />
                    <circle cx="50" cy="50" r="4" fill="currentColor" stroke="none" />
                  </g>
                </svg>
                <p className="arch-caption">معرفة تُضاء</p>
                <p className="arch-meta">197 سؤالًا · 14 قسمًا</p>
              </div>
            </div>
            <span className="hero-float hero-float--a">
              <BookIcon />
              مفتاح إجابات كامل
            </span>
            <span className="hero-float hero-float--b">
              <TrophyIcon />
              نتائج تفصيلية
            </span>
          </div>
        </div>
      </section>

      <section className="container page-section" aria-label="مميزات المنصة">
        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-icon">
              <TimerIcon />
            </span>
            <h3>مسابقة مؤقتة</h3>
            <p>
              مؤقت اختياري لكل سؤال، وترتيب عشوائي للأسئلة، دون كشف الإجابات أثناء المسابقة
              حتى تسلّم نتيجتك.
            </p>
          </article>
          <article className="feature-card">
            <span className="feature-icon">
              <SparkIcon />
            </span>
            <h3>تدريب فوري</h3>
            <p>
              اعرف الإجابة الصحيحة مباشرة بعد كل اختيار، واحفظ الأسئلة التي تحتاج إلى مراجعة
              لاحقة.
            </p>
          </article>
          <article className="feature-card">
            <span className="feature-icon">
              <ChartIcon />
            </span>
            <h3>إحصاءات ومراجعة</h3>
            <p>
              تحليل دقيق لكل قسم، ومراجعة كاملة للأخطاء، وسجل أفضل نتائجك على جهازك.
            </p>
          </article>
        </div>
      </section>

      <HomeGlance />

      <section id="categories" className="container page-section">
        <div className="section-head">
          <div className="section-head-copy">
            <span className="eyebrow">14 قسمًا معرفيًا</span>
            <h2 className="section-title-lg">اختر مجالك وابدأ</h2>
            <p className="section-sub">
              كل قسم مجموعة متكاملة من الأسئلة مع ثلاثة خيارات وإجابة صحيحة موثّقة من مفتاح
              الإجابات الأصلي.
            </p>
          </div>
          <Link href="/play" className="section-link">
            ابدأ تحديًا شاملًا
            <ArrowLeftIcon />
          </Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="container">
        <div className="quote-band">
          <GeometricPattern className="quote-pattern" opacity={0.12} size={80} />
          <div className="quote-content">
            <svg className="quote-mark" viewBox="0 0 48 48" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.3">
                <rect x="10" y="10" width="28" height="28" rx="2" />
                <rect x="10" y="10" width="28" height="28" rx="2" transform="rotate(45 24 24)" />
              </g>
            </svg>
            <blockquote className="quote-text">
              «من سلك طريقًا يلتمس فيه علمًا، سهل الله له به طريقًا إلى الجنة»
            </blockquote>
            <cite className="quote-source">رواه مسلم</cite>
          </div>
        </div>
      </section>

      <section id="how" className="container page-section">
        <div className="section-head">
          <div className="section-head-copy">
            <span className="eyebrow">ثلاث خطوات</span>
            <h2 className="section-title-lg">كيف يعمل التحدي؟</h2>
          </div>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">١</span>
            <h3>اختر القسم</h3>
            <p>حدد قسمًا معينًا أو ابدأ تحديًا شاملًا يغطي الأقسام الأربعة عشر كلها.</p>
          </article>
          <article className="step-card">
            <span className="step-number">٢</span>
            <h3>اضبط التحدي</h3>
            <p>اختر عدد الأسئلة، والمؤقت، ونمط المسابقة أو التدريب، وترتيب الأسئلة والخيارات.</p>
          </article>
          <article className="step-card">
            <span className="step-number">٣</span>
            <h3>أجب وحلّل</h3>
            <p>أجب على الأسئلة، ثم استعرض نتيجتك المفصلة لكل قسم وراجع أخطاءك وأعد المحاولة.</p>
          </article>
        </div>
      </section>

      <section className="container">
        <div className="cta-band">
          <div className="cta-copy">
            <h2>جاهز لتحدي معرفتك؟</h2>
            <p>
              {TOTAL_QUESTIONS} سؤالًا في {DATASET_STATS.categories} قسمًا بانتظارك. ابدأ الآن
              واكتشف مستواك في دقائق.
            </p>
          </div>
          <div className="cta-actions">
            <Link href="/play" className="btn btn--gold btn--lg">
              ابدأ التحدي
              <ArrowLeftIcon className="btn-icon" />
            </Link>
            <Link href="/review" className="btn btn--ghost btn--lg">
              <LayersIcon className="btn-icon" />
              استعرض البنك
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
