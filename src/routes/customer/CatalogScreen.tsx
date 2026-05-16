import { useEffect, useState } from 'react';
import TopBar from '../../components/TopBar';
import BottomNav from '../../components/BottomNav';
import { supabase, CatalogItem, publicImageUrl } from '../../lib/supabase';
import { useT, useI18n } from '../../lib/i18n';
import { formatRsd } from '../../lib/format';

export default function CatalogScreen() {
  const t = useT();
  const { lang } = useI18n();
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('catalog_items')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (error) {
        setError(t('common.error'));
        return;
      }
      setItems((data ?? []) as CatalogItem[]);
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <div className="app">
      <TopBar />
      <main className="app-main">
        <h1 className="screen-title">{t('catalog.title')}</h1>
        <p className="screen-sub">{t('catalog.subtitle')}</p>

        {error && <div className="error-banner">{error}</div>}

        {items === null ? (
          <div className="loader-block">
            <span className="loader" />
          </div>
        ) : items.length === 0 ? (
          <div className="empty">
            <div className="empty__title">{t('catalog.empty.title')}</div>
            <div>{t('catalog.empty.body')}</div>
          </div>
        ) : (
          <div className="catalog-grid">
            {items.map((it) => {
              const img = publicImageUrl(it.image_path);
              return (
                <article key={it.id} className="catalog-item">
                  {img ? (
                    <img src={img} alt={it.name} className="catalog-item__img" loading="lazy" />
                  ) : (
                    <div className="catalog-item__img" />
                  )}
                  <div className="catalog-item__body">
                    <h3 className="catalog-item__name">{it.name}</h3>
                    <div className="catalog-item__price">{formatRsd(it.price_rsd, lang)}</div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
