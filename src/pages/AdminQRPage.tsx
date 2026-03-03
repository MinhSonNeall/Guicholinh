import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Download, QrCode, Plus, Check, Trash2, Edit2, X } from 'lucide-react';
import './AdminQRPage.css';

interface BankAccount {
    id: string;
    bankId: string;
    bankName: string;
    accountNo: string;
    isActive: boolean;
    template: 'compact' | 'print' | 'qr_only';
}

const AdminQRPage: React.FC = () => {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form state
    const [selectedBank, setSelectedBank] = useState('');
    const [accountNo, setAccountNo] = useState('');
    const [template, setTemplate] = useState<'compact' | 'print' | 'qr_only'>('compact');

    // Vietnamese banks list
    const banks = [
        { id: 'VCB', name: 'Vietcombank' },
        { id: 'ICB', name: 'VietinBank' },
        { id: 'BIDV', name: 'BIDV' },
        { id: 'TCB', name: 'Techcombank' },
        { id: 'MB', name: 'MBBank' },
        { id: 'ACB', name: 'ACB' },
        { id: 'VPB', name: 'VPBank' },
        { id: 'TPB', name: 'TPBank' },
        { id: 'STB', name: 'Sacombank' },
        { id: 'HDB', name: 'HDBank' },
        { id: 'VCCB', name: 'VietCapitalBank' },
        { id: 'SCB', name: 'SCB' },
        { id: 'VIB', name: 'VIB' },
        { id: 'SHB', name: 'SHB' },
        { id: 'EIB', name: 'Eximbank' },
        { id: 'MSB', name: 'MSB' },
        { id: 'CAKE', name: 'CAKE by VPBank' },
        { id: 'Ubank', name: 'Ubank by VPBank' },
        { id: 'TIMO', name: 'Timo by VPBank' },
        { id: 'ViettelMoney', name: 'ViettelMoney' },
        { id: 'VNPTMoney', name: 'VNPTMoney' },
    ];

    const generateQRUrl = (account: BankAccount): string => {
        return `https://img.vietqr.io/image/${account.bankId}-${account.accountNo}-${account.template}.jpg`;
    };

    const handleOpenForm = (account?: BankAccount) => {
        if (account) {
            // Edit mode
            setEditingId(account.id);
            setSelectedBank(account.bankId);
            setAccountNo(account.accountNo);
            setTemplate(account.template);
        } else {
            // Add mode
            setEditingId(null);
            setSelectedBank('');
            setAccountNo('');
            setTemplate('compact');
        }
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setSelectedBank('');
        setAccountNo('');
        setTemplate('compact');
    };

    const handleSaveAccount = () => {
        if (!selectedBank || !accountNo) {
            alert('Vui lòng chọn ngân hàng và nhập số tài khoản!');
            return;
        }

        const bankName = banks.find(b => b.id === selectedBank)?.name || '';

        if (editingId) {
            // Update existing account
            setAccounts(accounts.map(acc =>
                acc.id === editingId
                    ? { ...acc, bankId: selectedBank, bankName, accountNo, template }
                    : acc
            ));
        } else {
            // Add new account
            const newAccount: BankAccount = {
                id: Date.now().toString(),
                bankId: selectedBank,
                bankName,
                accountNo,
                isActive: accounts.length === 0,
                template
            };
            setAccounts([...accounts, newAccount]);
        }

        handleCloseForm();
    };

    const handleSetActive = (id: string) => {
        setAccounts(accounts.map(acc => ({
            ...acc,
            isActive: acc.id === id
        })));
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Bạn có chắc muốn xóa tài khoản này?')) {
            const deletedAccount = accounts.find(acc => acc.id === id);
            const newAccounts = accounts.filter(acc => acc.id !== id);

            // If deleted account was active, set first remaining account as active
            if (deletedAccount?.isActive && newAccounts.length > 0) {
                newAccounts[0].isActive = true;
            }

            setAccounts(newAccounts);
        }
    };

    const downloadQR = (account: BankAccount) => {
        const url = generateQRUrl(account);
        const link = document.createElement('a');
        link.href = url;
        link.download = `QR_${account.bankId}_${account.accountNo}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-qr-page">
            <Helmet>
                <title>Quản lý QR Thanh toán | Admin</title>
            </Helmet>

            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>
                            <QrCode size={36} />
                            <span>Quản lý QR Thanh toán</span>
                        </h1>
                        <p>Quản lý các tài khoản ngân hàng để nhận thanh toán</p>
                    </div>
                    <button className="btn-add" onClick={() => handleOpenForm()}>
                        <Plus size={20} />
                        Thêm tài khoản
                    </button>
                </div>

                {/* Accounts Grid */}
                <div className="accounts-grid">
                    {accounts.length === 0 ? (
                        <div className="empty-state">
                            <QrCode size={64} />
                            <h3>Chưa có tài khoản nào</h3>
                            <p>Thêm tài khoản ngân hàng đầu tiên để bắt đầu</p>
                            <button className="btn-add" onClick={() => handleOpenForm()}>
                                <Plus size={20} />
                                Thêm tài khoản
                            </button>
                        </div>
                    ) : (
                        accounts.map(account => (
                            <div key={account.id} className={`account-card ${account.isActive ? 'account-card--active' : ''}`}>
                                {account.isActive && (
                                    <div className="active-badge">
                                        <Check size={16} />
                                        Đang sử dụng
                                    </div>
                                )}

                                <div className="account-qr">
                                    <img
                                        src={generateQRUrl(account)}
                                        alt={`QR ${account.bankName}`}
                                        className="qr-preview"
                                    />
                                </div>

                                <div className="account-info">
                                    <h3>{account.bankName}</h3>
                                    <p className="account-number">{account.accountNo}</p>
                                    <p className="account-template">Template: {account.template}</p>
                                </div>

                                <div className="account-actions">
                                    {!account.isActive && (
                                        <button
                                            className="btn-action btn-active"
                                            onClick={() => handleSetActive(account.id)}
                                            title="Đặt làm tài khoản chính"
                                        >
                                            <Check size={16} />
                                            Kích hoạt
                                        </button>
                                    )}
                                    <button
                                        className="btn-action btn-download"
                                        onClick={() => downloadQR(account)}
                                        title="Tải QR"
                                    >
                                        <Download size={16} />
                                    </button>
                                    <button
                                        className="btn-action btn-edit"
                                        onClick={() => handleOpenForm(account)}
                                        title="Chỉnh sửa"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        className="btn-action btn-delete"
                                        onClick={() => handleDelete(account.id)}
                                        title="Xóa"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Add/Edit Form Modal */}
                {showForm && (
                    <div className="modal-overlay" onClick={handleCloseForm}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingId ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}</h2>
                                <button className="btn-close" onClick={handleCloseForm}>
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Ngân hàng *</label>
                                    <select
                                        value={selectedBank}
                                        onChange={(e) => setSelectedBank(e.target.value)}
                                        className="form-select"
                                    >
                                        <option value="">-- Chọn ngân hàng --</option>
                                        {banks.map(bank => (
                                            <option key={bank.id} value={bank.id}>
                                                {bank.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Số tài khoản *</label>
                                    <input
                                        type="text"
                                        value={accountNo}
                                        onChange={(e) => setAccountNo(e.target.value)}
                                        placeholder="Nhập số tài khoản"
                                        className="form-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Template</label>
                                    <div className="template-options">
                                        <label className="radio-label">
                                            <input
                                                type="radio"
                                                value="compact"
                                                checked={template === 'compact'}
                                                onChange={(e) => setTemplate(e.target.value as any)}
                                            />
                                            <span>Compact</span>
                                        </label>
                                        <label className="radio-label">
                                            <input
                                                type="radio"
                                                value="print"
                                                checked={template === 'print'}
                                                onChange={(e) => setTemplate(e.target.value as any)}
                                            />
                                            <span>Print</span>
                                        </label>
                                        <label className="radio-label">
                                            <input
                                                type="radio"
                                                value="qr_only"
                                                checked={template === 'qr_only'}
                                                onChange={(e) => setTemplate(e.target.value as any)}
                                            />
                                            <span>QR Only</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button className="btn-cancel" onClick={handleCloseForm}>
                                    Hủy
                                </button>
                                <button className="btn-save" onClick={handleSaveAccount}>
                                    {editingId ? 'Cập nhật' : 'Thêm mới'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminQRPage;

