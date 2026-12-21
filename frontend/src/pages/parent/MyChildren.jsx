import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';

import API from '../../api/axios';

import toast from 'react-hot-toast';

import { useAuth } from '../../context/AuthState';

const MyChildren = () => {

  const navigate = useNavigate();

  const { user } = useAuth();

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchChildren() {

    try {

      const res = await API.get('/parents/my-children');

      setChildren(res.data.data || []);

    } catch {

      toast.error('Failed to fetch children');

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    return scheduleLoad(fetchChildren);
  }, []);

  const gradients = [
    'from-blue-500 to-blue-700',
    'from-purple-500 to-purple-700',
    'from-pink-500 to-pink-700',
    'from-green-500 to-green-700',
    'from-orange-500 to-orange-700',
    'from-indigo-500 to-indigo-700',
  ];

  return (
    <Layout>

      <Navbar
        title="My Children"
        subtitle={`${children.length} ${children.length === 1 ? 'child' : 'children'} enrolled`}
      />

      {loading ? (

        <div className="card text-center py-16">

          Loading...

        </div>

      ) : children.length === 0 ? (

        <div className="card text-center py-16">

          <p className="text-6xl mb-4">
            👨‍👩‍👧‍👦
          </p>

          <h3 className="text-xl font-bold text-gray-800">
            No Children Linked
          </h3>

          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            Your children need to be linked by the school administrator.
          </p>

          <div className="mt-6 bg-blue-50 border border-blue-200 p-4 rounded-lg inline-block">

            <p className="text-sm text-blue-700 font-semibold">
              Next Steps:
            </p>

            <ul className="text-sm text-blue-600 mt-2 text-left list-disc pl-5 space-y-1">

              <li>
                Contact your school administrator
              </li>

              <li>
                Provide your registered email:
                {' '}
                <strong>{user?.email}</strong>
              </li>

              <li>
                Provide your children's enrollment numbers
              </li>

              <li>
                Admin will link your children to your account
              </li>

            </ul>

          </div>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {children.map((child, idx) => (

            <div
              key={child._id}
              className="card hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer overflow-hidden"
              onClick={() => navigate(`/parent/child/${child._id}`)}
            >

              {/* Header */}

              <div
                className={`bg-gradient-to-br ${gradients[idx % gradients.length]} -m-6 mb-4 p-6 text-white`}
              >

                <div className="flex items-center gap-4">

                  <div className="w-20 h-20 rounded-full bg-white bg-opacity-30 flex items-center justify-center text-3xl font-bold backdrop-blur-sm">

                    {child.user?.name?.charAt(0).toUpperCase()}

                  </div>

                  <div className="flex-1">

                    <h3 className="text-xl font-bold">
                      {child.user?.name}
                    </h3>

                    <p className="text-sm opacity-90 mt-1">

                      {formatClass(child.class?.name)}
                      {' '}
                      -
                      {' '}
                      {child.section || 'N/A'}

                    </p>

                    <span className="inline-block mt-2 text-xs bg-white bg-opacity-20 px-2 py-0.5 rounded-full">

                      Roll #{child.rollNumber}

                    </span>

                  </div>

                </div>

              </div>

              {/* Student Info */}

              <div className="space-y-2 text-sm">

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    📧 Email:
                  </span>

                  <span className="font-medium text-gray-800 truncate">
                    {child.user?.email}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    🆔 Enrollment:
                  </span>

                  <span className="font-medium text-gray-800">
                    {child.enrollmentNumber}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    👤 Gender:
                  </span>

                  <span className="font-medium text-gray-800 capitalize">
                    {child.gender}
                  </span>

                </div>

                {child.dateOfBirth && (

                  <div className="flex justify-between">

                    <span className="text-gray-500">
                      🎂 DOB:
                    </span>

                    <span className="font-medium text-gray-800">

                      {new Date(
                        child.dateOfBirth
                      ).toLocaleDateString()}

                    </span>

                  </div>

                )}

              </div>

              {/* Action Button */}

              <div className="mt-4 pt-4 border-t border-gray-100">

                <button className="w-full btn-primary text-sm flex items-center justify-center gap-2">

                  👁️ View Full Details

                </button>

              </div>

            </div>

          ))}

        </div>

      )}

    </Layout>
  );
};

export default MyChildren;
