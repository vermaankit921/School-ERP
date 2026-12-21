import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { GraduationCap as PortalIcon } from 'lucide-react';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

import { useAuth } from '../../context/AuthState';
import { generateReportCard } from '../../utils/pdfGenerator';

const MyMarks = () => {

  const { user, profile } = useAuth();

  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  async function fetchResults() {
    try {

      const res = await API.get('/exams/my-results');

      setResults(res.data.data || []);
      setSummary(res.data.summary || {});

    } catch {

      toast.error('Failed to fetch results');

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    return scheduleLoad(fetchResults);
  }, []);

  const gradeColors = {
    'A+': 'bg-green-500 text-white',
    'A': 'bg-green-400 text-white',
    'B+': 'bg-blue-500 text-white',
    'B': 'bg-blue-400 text-white',
    'C+': 'bg-yellow-500 text-white',
    'C': 'bg-yellow-400 text-white',
    'D': 'bg-orange-500 text-white',
    'F': 'bg-red-500 text-white',
  };

  return (
    <Layout>

      <Navbar
        title="My Report Card"
        subtitle="Your academic performance"
      />

      {/* Download PDF Button */}

      <div className="flex justify-end mb-4">

        <button
          onClick={() =>
            generateReportCard(
              {
                name: user?.name,
                email: user?.email,
                class: profile?.class?.name,
                section: profile?.section,
                rollNumber: profile?.rollNumber,
                enrollmentNumber: profile?.enrollmentNumber,
              },
              results,
              summary
            )
          }
          disabled={results.length === 0}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          Download Report Card (PDF)
        </button>

      </div>

      {/* Overall Performance */}

      <div className="card mb-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white">

        <div className="flex items-center justify-between flex-wrap gap-4">

          <div>
            <h3 className="text-2xl font-bold">
              {user?.name}
            </h3>

            <p className="opacity-90">
              Academic Performance Overview
            </p>
          </div>

          <div className="text-right">

            <p className="text-5xl font-bold">
              {summary.total ? summary.overallPercentage + "%" : "—"}
            </p>

            <p className="text-sm opacity-90">
              Overall Score
            </p>

          </div>

        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">

          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">

            <p className="text-2xl font-bold">
              {summary.total || 0}
            </p>

            <p className="text-xs">
              Total Exams
            </p>

          </div>

          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">

            <p className="text-2xl font-bold">
              {summary.passed || 0}
            </p>

            <p className="text-xs">
              Passed
            </p>

          </div>

          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">

            <p className="text-2xl font-bold">
              {summary.failed || 0}
            </p>

            <p className="text-xs">
              Failed
            </p>

          </div>

          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">

            <p className="text-2xl font-bold">
              {summary.obtained || 0}
            </p>

            <p className="text-xs">
              Marks Got
            </p>

          </div>

        </div>

      </div>

      {/* Results Table */}

      <div className="card">

        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Exam Results
        </h3>

        {loading ? (

          <PendingRows/>

        ) : results.length === 0 ? (

          <div className="text-center py-12">

            <EmptyArt><PortalIcon size={18}/></EmptyArt>

            <p className="text-gray-500">
              No exam results yet
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-gray-50">

                <tr>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Exam
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Subject
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Marks
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    %
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Grade
                  </th>

                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {results.map((result) => (

                  <tr
                    key={result._id}
                    className="hover:bg-gray-50"
                  >

                    <td className="px-4 py-3">

                      <p className="font-medium text-gray-800">
                        {result.exam?.name}
                      </p>

                      <p className="text-xs text-gray-500 capitalize">
                        {result.exam?.examType?.replace('_', ' ')}
                      </p>

                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {result.exam?.subject}
                    </td>

                    <td className="px-4 py-3 text-gray-600 text-sm">

                      {new Date(
                        result.exam?.examDate
                      ).toLocaleDateString()}

                    </td>

                    <td className="px-4 py-3">

                      <span className="font-mono font-medium">

                        {result.marksObtained}/
                        {result.totalMarks}

                      </span>

                    </td>

                    <td className="px-4 py-3">

                      <span className="font-semibold text-gray-800">
                        {result.percentage}%
                      </span>

                    </td>

                    <td className="px-4 py-3">

                      <span
                        className={`inline-block w-10 h-10 rounded-full font-bold text-center leading-10 ${gradeColors[result.grade] || 'bg-gray-200'}`}
                      >
                        {result.grade}
                      </span>

                    </td>

                    <td className="px-4 py-3">

                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${
                          result.status === 'pass'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {result.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </Layout>
  );
};

export default MyMarks;
