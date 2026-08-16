import { useState, useEffect } from 'react';

import Layout from '../../components/Layout';

import Navbar from '../../components/Navbar';

import API from '../../api/axios';

import toast from 'react-hot-toast';

import {
  generateTeacherIDCard,
} from '../../utils/idCardGenerator';

const Teachers = () => {

  const [teachers, setTeachers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState('');

  const [showModal, setShowModal] =
    useState(false);

  const [formData, setFormData] =
    useState({

      name: '',

      email: '',

      password: '',

      phone: '',

      employeeId: '',

      subjects: '',

      qualification: '',

      experience: 0,

      salary: 0,

      dateOfJoining:
        new Date()
          .toISOString()
          .split('T')[0],

    });

  useEffect(() => {

    fetchTeachers();

  }, []);

  const fetchTeachers =
    async () => {

      try {

        const res =
          await API.get(
            '/teachers'
          );

        setTeachers(
          res.data.data || []
        );

      } catch (error) {

        toast.error(
          'Failed to fetch teachers'
        );

      } finally {

        setLoading(false);

      }
    };

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      try {

        const data = {

          ...formData,

          subjects:
            formData.subjects

              .split(',')

              .map((s) =>
                s.trim()
              )

              .filter(Boolean),

        };

        await API.post(
          '/teachers',
          data
        );

        toast.success(
          'Teacher added successfully!'
        );

        setShowModal(false);

        fetchTeachers();

        setFormData({

          name: '',

          email: '',

          password: '',

          phone: '',

          employeeId: '',

          subjects: '',

          qualification: '',

          experience: 0,

          salary: 0,

          dateOfJoining:
            new Date()
              .toISOString()
              .split('T')[0],

        });

      } catch (error) {

        toast.error(

          error.response?.data
            ?.message ||

            'Failed to add teacher'

        );

      }
    };

  const handleDelete =
    async (id) => {

      if (
        !window.confirm(
          'Delete this teacher?'
        )
      )
        return;

      try {

        await API.delete(
          `/teachers/${id}`
        );

        toast.success(
          'Teacher deleted'
        );

        fetchTeachers();

      } catch (error) {

        toast.error(
          'Failed to delete'
        );

      }
    };

  const filtered =
    teachers.filter(
      (t) =>

        t.user?.name
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||

        t.employeeId
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  return (

    <Layout>

      <Navbar
        title="Teachers Management"
        subtitle={`Total: ${teachers.length} teachers`}
      />

      {/* Search */}

      <div className="card mb-4">

        <div className="flex justify-between gap-4 flex-wrap">

          <input
            type="text"
            placeholder="🔍 Search teachers..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="input-field max-w-md"
          />

          <button
            onClick={() =>
              setShowModal(true)
            }
            className="btn-primary flex items-center gap-2"
          >

            ➕ Add Teacher

          </button>

        </div>

      </div>

      {/* Teachers Grid */}

      {loading ? (

        <div className="card text-center py-8">

          Loading...

        </div>

      ) : filtered.length ===
        0 ? (

        <div className="card text-center py-16">

          <p className="text-5xl mb-4">

            👨‍🏫

          </p>

          <p className="text-gray-500">

            No teachers found

          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {filtered.map(
            (teacher) => (

              <div
                key={teacher._id}
                className="card hover:shadow-xl transition-shadow"
              >

                {/* Header */}

                <div className="flex items-center gap-3 mb-4">

                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold">

                    {teacher.user?.name?.charAt(
                      0
                    )}

                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold text-gray-800">

                      {teacher.user?.name}

                    </h3>

                    <p className="text-xs text-gray-500">

                      {teacher.employeeId}

                    </p>

                  </div>

                </div>

                {/* Details */}

                <div className="space-y-2 text-sm">

                  <p>

                    <strong>

                      Subjects:

                    </strong>{' '}

                    {teacher.subjects?.join(
                      ', '
                    ) || 'N/A'}

                  </p>

                  <p>

                    <strong>

                      Qualification:

                    </strong>{' '}

                    {teacher.qualification}

                  </p>

                  <p>

                    <strong>

                      Experience:

                    </strong>{' '}

                    {teacher.experience}{' '}
                    years

                  </p>

                  <p>

                    <strong>

                      Email:

                    </strong>{' '}

                    {teacher.user?.email}

                  </p>

                </div>

                {/* Actions */}

                <div className="mt-4 pt-4 border-t flex gap-2 flex-wrap">

                  <button className="flex-1 btn-secondary text-sm">

                    View

                  </button>

                  {/* ID Card Button */}

                  <button
                    onClick={() => {

                      generateTeacherIDCard({

                        name:
                          teacher.user?.name,

                        employeeId:
                          teacher.employeeId,

                        qualification:
                          teacher.qualification,

                        subjects:
                          teacher.subjects,

                        experience:
                          teacher.experience,

                        phone:
                          teacher.user?.phone,

                      });

                      toast.success(
                        'ID Card generated!'
                      );
                    }}
                    className="text-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg text-xs font-medium"
                  >

                    🪪 ID

                  </button>

                  {/* Delete */}

                  <button
                    onClick={() =>
                      handleDelete(
                        teacher._id
                      )
                    }
                    className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm"
                  >

                    🗑️

                  </button>

                </div>

              </div>
            )
          )}

        </div>

      )}

      {/* Add Teacher Modal */}

      {showModal && (

        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">

              <h3 className="text-lg font-semibold">

                Add New Teacher

              </h3>

              <button
                onClick={() =>
                  setShowModal(false)
                }
                className="text-2xl text-gray-500"
              >

                ×

              </button>

            </div>

            <form
              onSubmit={
                handleSubmit
              }
              className="grid grid-cols-2 gap-4"
            >

              {/* Form Fields */}

              <div>

                <label className="block text-sm font-medium mb-1">

                  Full Name *

                </label>

                <input
                  type="text"
                  value={
                    formData.name
                  }
                  onChange={(e) =>
                    setFormData({

                      ...formData,

                      name:
                        e.target
                          .value,

                    })
                  }
                  className="input-field"
                  required
                />

              </div>

            </form>

          </div>

        </div>

      )}

    </Layout>

  );
};

export default Teachers;