import { BarChart3 as UiBarChart3, CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, Download as UiDownload, FileText as UiFileText, Folder as UiFolder, GraduationCap as UiGraduationCap, School as UiSchool, Upload as UiUpload, User as UiUser, Users as UiUsers, XCircle as UiXCircle } from 'lucide-react';
import { useState } from 'react';
import { decide } from '../../components/decision';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const BulkImport = () => {
  const [activeTab, setActiveTab] = useState('students');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);
  const [exporting, setExporting] = useState(false);

  const tabs = [
    { id: 'students', label: 'Students', icon: <UiGraduationCap className="erp-icon" aria-hidden="true"/>, color: 'blue' },
    { id: 'teachers', label: 'Teachers', icon: <UiUser className="erp-icon" aria-hidden="true"/>, color: 'green' },
    { id: 'parents', label: 'Parents', icon: <UiUsers className="erp-icon" aria-hidden="true"/>, color: 'orange' },
  ];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResults(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    if (!await decide('Import '+activeTab+' from '+file.name+'? This will create school records.', 'Import records')) return;
    setUploading(true);
    setResults(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await API.post(`/bulk/${activeTab}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResults(res.data.results);
      toast.success(res.data.message);
      setFile(null);
      document.getElementById('file-input').value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await API.get(`/bulk/template/${activeTab}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeTab}_template.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Template downloaded!');
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  const handleExport = async (type) => {
    setExporting(true);
    try {
      const response = await API.get(`/bulk/export/${type}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}_export_${Date.now()}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success(`${type} exported successfully!`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const currentTab = tabs.find(t => t.id === activeTab);

  return (
    <Layout>
      <Navbar title="Bulk Import & Export" subtitle="Import or export data using Excel/CSV files" />

      {/* Export Section */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span><UiUpload className="erp-icon" aria-hidden="true"/></span> Export Data
        </h3>
        <p className="text-sm text-gray-500 mb-4">Download data as Excel file</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button onClick={() => handleExport('students')} disabled={exporting}
            className="p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all text-center disabled:opacity-50">
            <div className="text-3xl mb-2"><UiGraduationCap className="erp-icon" aria-hidden="true"/></div>
            <p className="font-medium text-sm">Students</p>
          </button>
          <button onClick={() => handleExport('teachers')} disabled={exporting}
            className="p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:shadow-md transition-all text-center disabled:opacity-50">
            <div className="text-3xl mb-2"><UiUser className="erp-icon" aria-hidden="true"/></div>
            <p className="font-medium text-sm">Teachers</p>
          </button>
          <button onClick={() => handleExport('parents')} disabled={exporting}
            className="p-4 border-2 border-orange-200 rounded-lg hover:border-orange-400 hover:shadow-md transition-all text-center disabled:opacity-50">
            <div className="text-3xl mb-2"><UiUsers className="erp-icon" aria-hidden="true"/></div>
            <p className="font-medium text-sm">Parents</p>
          </button>
          <button onClick={() => handleExport('classes')} disabled={exporting}
            className="p-4 border-2 border-purple-200 rounded-lg hover:border-purple-400 hover:shadow-md transition-all text-center disabled:opacity-50">
            <div className="text-3xl mb-2"><UiSchool className="erp-icon" aria-hidden="true"/></div>
            <p className="font-medium text-sm">Classes</p>
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span><UiDownload className="erp-icon" aria-hidden="true"/></span> Bulk Import
        </h3>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b pb-2">
          {tabs.map(tab => (
            <button key={tab.id}
              onClick={() => { setActiveTab(tab.id); setFile(null); setResults(null); }}
              className={`px-4 py-2 rounded-lg font-medium text-sm ${
                activeTab === tab.id 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded">
          <h4 className="font-semibold text-blue-800 mb-2"><UiClipboardList className="erp-icon" aria-hidden="true"/> Instructions:</h4>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal pl-5">
            <li>Download the template Excel file</li>
            <li>Fill in the data following the format</li>
            <li>Save and upload the file</li>
            <li>For students: Create classes first before importing</li>
          </ol>
        </div>

        {/* Download Template */}
        <button onClick={downloadTemplate}
          className="mb-4 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium flex items-center gap-2">
          <UiFileText className="erp-icon" aria-hidden="true"/> Download {currentTab.label} Template
        </button>

        {/* File Upload */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <div className="text-5xl mb-3"><UiUpload className="erp-icon" aria-hidden="true"/></div>
          <p className="text-gray-600 mb-4">Choose Excel or CSV file to upload</p>
          
          <input 
            type="file"
            id="file-input"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <label htmlFor="file-input" 
            className="inline-block px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg cursor-pointer font-medium">
            <UiFolder className="erp-icon" aria-hidden="true"/> Choose File
          </label>

          {file && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg inline-block">
              <p className="text-sm text-green-700">
                <UiCheckCircle className="erp-icon" aria-hidden="true"/> Selected: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(2)} KB)
              </p>
            </div>
          )}

          {file && (
            <div className="mt-4">
              <button onClick={handleUpload} disabled={uploading}
                className="px-8 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium disabled:opacity-50">
                {uploading ? '⏳ Uploading...' : `🚀 Import ${currentTab.label}`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4"><UiBarChart3 className="erp-icon" aria-hidden="true"/> Import Results</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="card bg-green-50 border-green-200">
              <p className="text-3xl font-bold text-green-600">{results.success?.length || 0}</p>
              <p className="text-sm text-gray-600 mt-1"><UiCheckCircle className="erp-icon" aria-hidden="true"/> Success</p>
            </div>
            <div className="card bg-red-50 border-red-200">
              <p className="text-3xl font-bold text-red-600">{results.failed?.length || 0}</p>
              <p className="text-sm text-gray-600 mt-1"><UiXCircle className="erp-icon" aria-hidden="true"/> Failed</p>
            </div>
          </div>

          {results.success?.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-green-700 mb-2"><UiCheckCircle className="erp-icon" aria-hidden="true"/> Successfully Imported:</h4>
              <div className="max-h-48 overflow-y-auto bg-green-50 p-3 rounded-lg">
                {results.success.map((item, i) => (
                  <div key={i} className="text-sm border-b border-green-200 py-1">
                    {JSON.stringify(item)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.failed?.length > 0 && (
            <div>
              <h4 className="font-semibold text-red-700 mb-2"><UiXCircle className="erp-icon" aria-hidden="true"/> Failed Records:</h4>
              <div className="max-h-48 overflow-y-auto bg-red-50 p-3 rounded-lg">
                {results.failed.map((item, i) => (
                  <div key={i} className="text-sm border-b border-red-200 py-2">
                    <p className="text-red-700"><strong>Error:</strong> {item.error}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Row: {JSON.stringify(item.row).substring(0, 100)}...
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default BulkImport;
