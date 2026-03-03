import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer: React.FC = () => {
    return (
        <footer className="footer">
            <div className="footer__main">
                <div className="container">
                    <div className="footer__grid">
                        {/* About */}
                        <div className="footer__section">
                            <h3 className="footer__title">KHO TÀI KHOẢN</h3>
                            <p className="footer__description">
                                Cung cấp tài khoản premium, phần mềm bản quyền chính hãng với giá tốt nhất.
                                Bảo hành trọn gói, hỗ trợ 24/7.
                            </p>
                            <div className="footer__social">
                                <a href="#" className="footer__social-link" aria-label="Facebook">
                                    <Facebook size={20} />
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="footer__section">
                            <h4 className="footer__heading">Liên kết nhanh</h4>
                            <ul className="footer__list">
                                <li><Link to="/gioi-thieu">Giới thiệu</Link></li>
                                <li><Link to="/huong-dan">Hướng dẫn mua hàng</Link></li>
                                <li><Link to="/chinh-sach">Chính sách bảo hành</Link></li>
                                <li><Link to="/dieu-khoan">Điều khoản sử dụng</Link></li>
                                <li><Link to="/blog">Blog tin tức</Link></li>
                            </ul>
                        </div>

                        {/* Categories */}
                        <div className="footer__section">
                            <h4 className="footer__heading">Danh mục sản phẩm</h4>
                            <ul className="footer__list">
                                <li><Link to="/danh-muc/1">Công cụ AI</Link></li>
                                <li><Link to="/danh-muc/2">Học tập</Link></li>
                                <li><Link to="/danh-muc/3">Làm việc</Link></li>
                                <li><Link to="/danh-muc/4">Giải trí</Link></li>
                                <li><Link to="/danh-muc/5">VPN</Link></li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div className="footer__section">
                            <h4 className="footer__heading">Liên hệ</h4>
                            <ul className="footer__contact">
                                <li>
                                    <Phone size={16} />
                                    <span>0865 890 208</span>
                                </li>
                                <li>
                                    <Mail size={16} />
                                    <span>support@khotaikhoan.com</span>
                                </li>
                                <li>
                                    <MapPin size={16} />
                                    <span>Hà Nội, Việt Nam</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom */}
            <div className="footer__bottom">
                <div className="container">
                    <div className="footer__bottom-content">
                        <p>&copy; 2026 Kho Tài Khoản. All rights reserved.</p>
                        <div className="footer__payment">
                            <span>Phương thức thanh toán:</span>
                            <span>Momo • Banking • Visa</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
