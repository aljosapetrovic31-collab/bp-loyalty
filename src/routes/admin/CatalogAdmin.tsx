import { FormEvent, useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { supabase, CatalogItem, publicImageUrl } from '../../lib/supabase';
import { useT, useI18n } from '../../lib/i18n';
import { formatRsd } from '../../lib/format';

type EditState = {
  id: string | null;
  name: string;
  price: string;
  is_active: boolean;
  image_path: string | null;
};

const EMPTY: EditState = { id: null, name: '', price: '', is_active: true, image_path: null };

export default function CatalogAdmin() {
  const t = useT();
  const { lang } = useI18n();
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('catalog_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      setError(t('common.error'));
      return;
    }
    setItems((data ?? []) as CatalogItem[]);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEdit({ ...EMPTY });
    setFile(null);
    setError(null);
  };

  const openEdit = (it: CatalogItem) => {
    setEdit({
      id: it.id,
      name: it.name,
      price: String(it.price_rsd),
      is_active: it.is_active,
      image_path: it.image_path
    });
    setFile(null);
    setError(null);
  };

  const close = () => {
    setEdit(null);
    setFile(null);
    setError(null);
  };

  const uploadImage = async (f: File): Promise<string | null> => {
    setUploading(true);
    try {
      const compressed = await imageCompression(f, {
        maxSizeMB: 0.6,
        maxWidthOrHeight: 1280,
        useWebWorker: true,
        fileType: 'image/jpeg'
      });
      const ext = 'jpg';
      const path = `items/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('catalog').upload(path, compressed, {
        contentType: 'image/jpeg',
        upsert: false
      });
      if (upErr) {
        console.error(upErr);
        setError(t('common.error'));
        return null;
      }
      return path;
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const price = Math.round(Number(edit.price));
    if (!edit.name.trim() || !Number.isFinite(price) || price <= 0) {
      setError(t('common.error'));
      return;
    }
    setSaving(true);
    setError(null);

    let imagePath = edit.image_path;
    if (file) {
      const uploaded = await uploadImage(file);
      if (!uploaded) {
        setSaving(false);
        return;
      }
      imagePath = uploaded;
    }

    if (edit.id) {
      const { error: upErr } = await supabase
        .from('catalog_items')
        .update({
          name: edit.name.trim(),
          price_rsd: price,
          is_active: edit.is_active,
          image_path: imagePath,
          updated_at: new Date().toISOString()
        })
        .eq('id', edit.id);
      if (upErr) {
        setError(t('common.error'));
        setSaving(false);
        return;
      }
    } else {
      const { error: insErr } = await supabase.from('catalog_items').insert({
        name: edit.name.trim(),
        price_rsd: price,
        is_active: edit.is_active,
        image_path: imagePath,
        sort_order: items.length
      });
      if (insErr) {
        setError(t('common.error'));
        setSaving(false);
        return;
      }
    }
    setSaving(false);
    close();
    await load();
  };

  const remove = async (it: CatalogItem) => {
    if (!confirm(t('admin.confirmDelete'))) return;
    const { error: delErr } = await supabase.from('catalog_items').delete().eq('id', it.id);
    if (delErr) {
      setError(t('common.error'));
      return;
    }
    if (it.image_path) {
      await supabase.storage.from('catalog').remove([it.image_path]);
    }
    await load();
  };

  return (
    <>
      <h1 className="screen-title">{t('admin.catalogTitle')}</h1>

      {error && <div className="error-banner">{error}</div>}

      {!edit && (
        <>
          <button className="btn" onClick={openCreate} style={{ marginBottom: 14 }}>
            {t('admin.addItem')}
          </button>

          {loading ? (
            <div className="loader-block">
              <span className="loader" />
            </div>
          ) : items.length === 0 ? (
            <div className="empty">
              <div className="empty__title">{t('catalog.empty.title')}</div>
            </div>
          ) : (
            <div className="catalog-grid">
              {items.map((it) => {
                const img = publicImageUrl(it.image_path);
                return (
                  <article key={it.id} className="catalog-item">
                    {img ? (
                      <img src={img} alt={it.name} className="catalog-item__img" />
                    ) : (
                      <div className="catalog-item__img" />
                    )}
                    <div className="catalog-item__body">
                      <h3 className="catalog-item__name">{it.name}</h3>
                      <div className="catalog-item__price">{formatRsd(it.price_rsd, lang)}</div>
                      {!it.is_active && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--bone-200)', marginTop: 6 }}>
                          ({t('admin.itemActive')}: —)
                        </div>
                      )}
                      <div className="row" style={{ marginTop: 8 }}>
                        <button className="btn btn--ghost btn--inline" onClick={() => openEdit(it)}>
                          {t('admin.edit')}
                        </button>
                        <button className="btn btn--danger btn--inline" onClick={() => remove(it)}>
                          {t('admin.delete')}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {edit && (
        <form className="card" onSubmit={save}>
          <label className="field">
            <span className="field__label">{t('admin.itemName')}</span>
            <input
              className="field__input"
              type="text"
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              required
              maxLength={120}
            />
          </label>

          <label className="field">
            <span className="field__label">{t('admin.itemPrice')}</span>
            <input
              className="field__input"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={edit.price}
              onChange={(e) => setEdit({ ...edit, price: e.target.value })}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">{t('admin.itemImage')}</span>
            <input
              className="field__input"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {edit.image_path && !file && (
              <span className="field__hint">
                <img
                  src={publicImageUrl(edit.image_path) ?? undefined}
                  alt=""
                  style={{ maxWidth: 120, marginTop: 8, borderRadius: 6 }}
                />
              </span>
            )}
            {uploading && <span className="field__hint">{t('admin.uploading')}</span>}
          </label>

          <label className="field" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              checked={edit.is_active}
              onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })}
            />
            <span className="field__label" style={{ margin: 0 }}>
              {t('admin.itemActive')}
            </span>
          </label>

          <div className="row">
            <button type="button" className="btn btn--ghost" onClick={close} disabled={saving || uploading}>
              {t('admin.cancel')}
            </button>
            <button type="submit" className="btn" disabled={saving || uploading}>
              {saving || uploading ? <span className="loader" /> : t('admin.save')}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
