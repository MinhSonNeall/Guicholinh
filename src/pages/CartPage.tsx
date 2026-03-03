import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ChevronLeft, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './CartPage.css';

const CartPage: React.FC = () => {
    const { cartItems, removeFromCart, updateQuantity, totalAmount, itemCount } = useCart();
    const navigate = useNavigate();

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (itemCount === 0) {
        return (
            <div className="cart-page cart-page--empty">
                <Helmet>
                    <title>Giỏ hàng trống | Kho Tài Khoản</title>
                </Helmet>
                <div className="container">
                    <div className="empty-cart">
                        <ShoppingBag size={80} />
                        <h2>Giỏ hàng của bạn đang trống</h2>
                        <p>Hãy chọn cho mình những sản phẩm tuyệt vời nhất nhé!</p>
                        <Link to="/san-pham" className="btn-primary">
                            Tiếp tục mua sắm
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <Helmet>
                <title>{`Giỏ hàng (${itemCount}) | Kho Tài Khoản`}</title>
            </Helmet>

            <div className="container">
                <div className="cart-header">
                    <h1>Giỏ hàng của bạn</h1>
                    <p>Bạn đang có {itemCount} sản phẩm trong giỏ hàng</p>
                </div>

                <div className="cart-content">
                    {/* Cart Items List */}
                    <div className="cart-items">
                        <div className="cart-items__header">
                            <span className="col-product">Sản phẩm</span>
                            <span className="col-price">Giá</span>
                            <span className="col-quantity">Số lượng</span>
                            <span className="col-total">Thành tiền</span>
                            <span className="col-action"></span>
                        </div>

                        {cartItems.map((item) => (
                            <div key={item.productId} className="cart-item">
                                <div className="cart-item__product col-product">
                                    <img src={item.imageUrl} alt={item.productName} />
                                    <div className="cart-item__info">
                                        <h3>{item.productName}</h3>
                                        <p>Loại: Tài khoản</p>
                                    </div>
                                </div>
                                <div className="cart-item__price col-price">
                                    {item.price.toLocaleString('vi-VN')}đ
                                </div>
                                <div className="cart-item__quantity col-quantity">
                                    <div className="quantity-control">
                                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 0)}
                                            min="1"
                                        />
                                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                                    </div>
                                </div>
                                <div className="cart-item__total col-total">
                                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                </div>
                                <div className="cart-item__action col-action">
                                    <button
                                        className="btn-remove"
                                        onClick={() => removeFromCart(item.productId)}
                                        title="Xóa khỏi giỏ hàng"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div className="cart-footer">
                            <Link to="/san-pham" className="btn-back">
                                <ChevronLeft size={20} />
                                Tiếp tục mua sắm
                            </Link>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="cart-summary">
                        <div className="summary-card">
                            <h2>Chi tiết đơn hàng</h2>
                            <div className="summary-row">
                                <span>Tạm tính ({itemCount} sản phẩm)</span>
                                <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                            </div>
                            <div className="summary-row">
                                <span>Giảm giá</span>
                                <span>0đ</span>
                            </div>
                            <div className="summary-row summary-row--total">
                                <span>Tổng cộng</span>
                                <span>{totalAmount.toLocaleString('vi-VN')}đ</span>
                            </div>
                            <button
                                className="btn-checkout"
                                onClick={handleCheckout}
                            >
                                <CreditCard size={20} />
                                Tiến hành thanh toán
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
