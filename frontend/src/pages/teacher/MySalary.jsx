import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { Wallet as PortalIcon } from 'lucide-react';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../../context/AuthState';

const MySalary = () => {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchSalaries() {
    try {
      const res = await API.get('/salary/my-salary');
      setSalaries(res.data.data || []);
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    return scheduleLoad(fetchSalaries);
  }, []);

  const downloadSlip = (salary) => {
    const doc = new jsPDF();

    // Header
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('SALARY SLIP', 105, 18, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('SCHOOL ERP', 105, 45, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`For: ${salary.month} ${salary.year}`, 105, 53, { align: 'center' });

    // Employee Info
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Name:', 20, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(user?.name || 'N/A', 60, 70);

    doc.setFont('helvetica', 'bold');
    doc.text('Status:', 130, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(salary.status?.toUpperCase() || 'N/A', 150, 70);

    // Earnings & Deductions table
    autoTable(doc, {
      startY: 80,
      head: [['Earnings', 'Amount', 'Deductions', 'Amount']],
      body: [
        ['Basic Salary', `Rs. ${salary.basicSalary}`, 'PF', `Rs. ${salary.pf}`],
        ['HRA', `Rs. ${salary.hra}`, 'Tax (TDS)', `Rs. ${salary.tax}`],
        ['Transport', `Rs. ${salary.transportAllowance}`, 'Leave Deduction', `Rs. ${salary.leaveDeduction}`],
        ['Medical', `Rs. ${salary.medicalAllowance}`, 'Other', `Rs. ${salary.otherDeductions}`],
        ['Bonus', `Rs. ${salary.bonus}`, '', ''],
        [
          { content: 'Gross Salary', styles: { fontStyle: 'bold' } },
          { content: `Rs. ${salary.grossSalary}`, styles: { fontStyle: 'bold' } },
          { content: 'Total Deductions', styles: { fontStyle: 'bold' } },
          { content: `Rs. ${salary.totalDeductions}`, styles: { fontStyle: 'bold' } },
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246], textColor: 255 },
    });

    // Net Salary
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFillColor(34, 197, 94);
    doc.rect(15, finalY, 180, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`NET SALARY: Rs. ${salary.netSalary}`, 105, finalY + 10, { align: 'center' });

    doc.save(`Salary_Slip_${salary.month}_${salary.year}.pdf`);
  };

  return (
    <Layout>
      <Navbar title="My Salary" subtitle="View your salary slips" />

      {loading ? <PendingRows/> :
       salaries.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <p className="text-gray-500">No salary records</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {salaries.map(salary => (
            <div key={salary._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg">{salary.month} {salary.year}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                    salary.status === 'paid' ? 'bg-green-100 text-green-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {salary.status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-blue-600">₹{salary.netSalary?.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Net Salary</p>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Gross Salary:</span>
                  <span className="font-medium text-green-600">₹{salary.grossSalary?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Deductions:</span>
                  <span className="font-medium text-red-600">-₹{salary.totalDeductions?.toLocaleString()}</span>
                </div>
                {salary.paidDate && (
                  <p className="text-xs text-gray-500 pt-2 border-t">
                    Paid: {new Date(salary.paidDate).toLocaleDateString()}
                  </p>
                )}
              </div>

              <button onClick={() => downloadSlip(salary)} className="w-full btn-primary mt-4 text-sm">
                Download Slip
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MySalary;
