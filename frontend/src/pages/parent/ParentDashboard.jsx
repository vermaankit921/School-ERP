import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';

import API from '../../api/axios';

import { useAuth } from '../../context/AuthState';

import toast from 'react-hot-toast';

const ParentDashboard = () => {

  const { user } = useAuth();

  const navigate = useNavigate();

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  async function fetchData() {

    try {

      const [childrenRes, noticesRes] = await Promise.all([

        API.get('/parents/my-children').catch(() => ({
          data: { data: [] },
        })),

        API.get('/notices').catch(() => ({
          data: { data: [] },
        })),

      ]);

      setChildren(childrenRes.data.data || []);

      setNotices(
        (noticesRes.data.data || []).slice(0, 5)
      );

    } catch {

      toast.error('Failed to load data');

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    return scheduleLoad(fetchData);
  }, []);

  const gradients = [
    'from-blue-500 to-blue-700',
    'from-purple-500 to-purple-700',
    'from-pink-500 to-pink-700',
    'from-green-500 to-green-700',
  ];

  return (
    <Layout>

      <Navbar
        title={`Welcome, ${user?.name}! 👨‍👩‍👧‍👦`}
        subtitle="Track your children's academic journey"
      />

      {/* Quick Action Cards */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

        {/* Children */}

        <button
          onClick={() => navigate('/parent/children')}
          className="card hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer text-left"
        >

          <div className="p-3 bg-blue-50 rounded-lg inline-block mb-2">

            <span className="text-2xl">
              👨‍👩‍👧‍👦
            </span>

          </div>

          <p className="text-3xl font-bold text-gray-800">
            {children.length}
          </p>

          <p className="text-sm text-gray-500">
            My Children
          </p>

        </button>

        {/* Fees */}

        <button
          onClick={() => navigate('/parent/fees')}
          className="card hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer text-left"
        >

          <div className="p-3 bg-orange-50 rounded-lg inline-block mb-2">

            <span className="text-2xl">
              💰
            </span>

          </div>

          <p className="text-lg font-bold text-gray-800">
            Pay Fees
          </p>

          <p className="text-sm text-gray-500">
            Manage payments
          </p>

        </button>

        {/* Notices */}

        <button
          onClick={() => navigate('/parent/notices')}
          className="card hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer text-left"
        >

          <div className="p-3 bg-red-50 rounded-lg inline-block mb-2">

            <span className="text-2xl">
              📢
            </span>

          </div>

          <p className="text-lg font-bold text-gray-800">
            Notices
          </p>

          <p className="text-sm text-gray-500">
            School updates
          </p>

        </button>

        {/* Messages */}

        <button
          onClick={() => navigate('/messages')}
          className="card hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer text-left"
        >

          <div className="p-3 bg-purple-50 rounded-lg inline-block mb-2">

            <span className="text-2xl">
              ✉️
            </span>

          </div>

          <p className="text-lg font-bold text-gray-800">
            Messages
          </p>

          <p className="text-sm text-gray-500">
            Contact teachers
          </p>

        </button>

      </div>

      {/* Children Section */}

      <div className="card mb-6">

        <div className="flex justify-between items-center mb-4">

          <h3 className="text-lg font-semibold">
            👨‍👩‍👧‍👦 My Children
          </h3>

          <button
            onClick={() => navigate('/parent/children')}
            className="text-sm text-blue-600 hover:underline"
          >
            View All →
          </button>

        </div>

        {loading ? (

          <p className="text-center py-8">
            Loading...
          </p>

        ) : children.length === 0 ? (

          <div className="text-center py-12 bg-yellow-50 rounded-lg p-6">

            <p className="text-5xl mb-3">
              👨‍👩‍👧‍👦
            </p>

            <h4 className="font-semibold text-gray-800 text-lg">
              No Children Linked Yet
            </h4>

            <p className="text-gray-600 text-sm mt-2 max-w-md mx-auto">
              Your children need to be linked to your account by the school administrator.
              Please contact the admin office for assistance.
            </p>

            <div className="mt-4 inline-block bg-yellow-100 px-4 py-2 rounded-lg">

              <p className="text-xs text-yellow-800">
                ℹ️ Only school admins can link/unlink children to parent accounts
              </p>

            </div>

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

            {children.map((child, idx) => (

              <div
                key={child._id}
                onClick={() => navigate(`/parent/child/${child._id}`)}
                className={`bg-gradient-to-br ${gradients[idx % gradients.length]} rounded-xl p-4 text-white cursor-pointer hover:scale-105 transition-transform`}
              >

                <div className="flex items-center gap-3">

                  <div className="w-14 h-14 rounded-full bg-white bg-opacity-30 flex items-center justify-center text-2xl font-bold">

                    {child.user?.name?.charAt(0)}

                  </div>

                  <div>

                    <h4 className="font-bold">
                      {child.user?.name}
                    </h4>

                    <p className="text-xs opacity-90">

                      {formatClass(child.class?.name, child.section)}

                    </p>

                    <p className="text-xs opacity-75">

                      Roll #{child.rollNumber}

                    </p>

                  </div>

                </div>

                <button className="w-full mt-3 bg-white bg-opacity-20 hover:bg-opacity-30 py-2 rounded-lg text-sm">

                  View Details →

                </button>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Notices */}

      <div className="card">

        <div className="flex justify-between items-center mb-4">

          <h3 className="text-lg font-semibold">
            📢 Latest Notices
          </h3>

          <button
            onClick={() => navigate('/parent/notices')}
            className="text-sm text-blue-600 hover:underline"
          >
            View All →
          </button>

        </div>

        {notices.length === 0 ? (

          <p className="text-center py-8 text-gray-500">
            No notices
          </p>

        ) : (

          <div className="space-y-3">

            {notices.map((notice) => (

              <div
                key={notice._id}
                className="border-l-4 border-blue-500 p-3 bg-blue-50 rounded"
              >

                <div className="flex justify-between">

                  <div>

                    <p className="font-semibold text-sm">
                      {notice.title}
                    </p>

                    <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                      {notice.description}
                    </p>

                  </div>

                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">

                    {new Date(
                      notice.createdAt
                    ).toLocaleDateString()}

                  </span>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </Layout>
  );
};

export default ParentDashboard;
