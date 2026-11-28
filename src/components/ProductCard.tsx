import { Link } from 'react-router-dom';
import { GRADE_INFO } from '../lib/kb';
import { productPhoto } from '../lib/media';
import { priceFor, useStore } from '../lib/store';
import type { Product } from '../lib/types';
import { formatIDR, formatKg } from '../lib/utils';
import { Icon } from './Icon';
import { DiscountPill, GradeChip, RescueTimer } from './ui';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const saved = wishlist.includes(product.id);
  const price = priceFor(product.basePrice, product.grade);
  const soldOut = product.stockKg <= 0;

  return (
    <div className={`product-card ${soldOut ? 'is-soldout' : ''}`}>
      <Link to={`/produk/${product.id}`} className="product-media" aria-label={product.name}>
        <img className="product-photo" src={productPhoto(product)} alt={product.name} loading="lazy" />
        <span className="media-top">
          <GradeChip grade={product.grade} />
          <button
            type="button"
            className={`wish-btn ${saved ? 'is-saved' : ''}`}
            aria-label={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
          >
            <Icon name="heart" size={16} />
          </button>
        </span>
        <span className="media-bottom">
          <RescueTimer to={product.rescueAt} grade={product.grade} compact />
          <span className="score-mini">{Math.round(product.healthScore)}/100</span>
        </span>
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span className="dot-sep">•</span>
          <span>{product.region}</span>
        </div>
        <Link to={`/produk/${product.id}`} className="product-title">
          {product.name}
        </Link>
        <p className="product-seller">
          <Icon name="store" size={13} /> {product.sellerName}
        </p>

        <div className="product-price-row">
          <div className="price-block">
            <strong>{formatIDR(price)}</strong>
            <span className="per-kg">/kg</span>
            {GRADE_INFO[product.grade].factor < 1 && <s>{formatIDR(product.basePrice)}</s>}
          </div>
          <button
            type="button"
            className="add-btn"
            aria-label={`Tambah ${product.name} ke keranjang`}
            disabled={soldOut}
            onClick={() => addToCart(product.id, 1)}
          >
            <Icon name={soldOut ? 'close' : 'plus'} size={17} />
          </button>
        </div>

        <div className="product-foot">
          <span className={`stock ${soldOut ? 'stock-empty' : ''}`}>
            {soldOut ? 'Stok habis' : `Sisa ${formatKg(product.stockKg)}`}
          </span>
          <DiscountPill grade={product.grade} />
        </div>
      </div>
    </div>
  );
}

export function ProductRow({ product }: { product: Product }) {
  const price = priceFor(product.basePrice, product.grade);
  return (
    <Link to={`/produk/${product.id}`} className="product-row">
      <img className="row-photo" src={productPhoto(product)} alt="" loading="lazy" />
      <span className="row-main">
        <strong>{product.name}</strong>
        <span>
          {product.sellerName} · {product.region}
        </span>
      </span>
      <span className="row-grade">
        <GradeChip grade={product.grade} />
      </span>
      <span className="row-price">
        <strong>{formatIDR(price)}</strong>
        <span>/kg · {formatKg(product.stockKg)}</span>
      </span>
      <RescueTimer to={product.rescueAt} grade={product.grade} compact />
    </Link>
  );
}
