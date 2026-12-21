import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import AccountDialog from '../../components/AccountDialog';
import { CreditCard as UiCreditCard, GraduationCap as UiGraduationCap, Plus as UiPlus } from 'lucide-react';
import { useState, useEffect } from 'react';

import Layout from '../../components/Layout';

import Navbar from '../../components/Navbar';

import API from '../../api/axios';

import toast from 'react-hot-toast';

import {
  generateStudentIDCard,
  generateBulkIDCards,
} from '../../utils/idCardGenerator';

const Students = () => {

  const [students, setStudents] =
    useState([]);

  const [classes, setClasses] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState('');

  const [showModal, setShowModal] =
    useState(false);

  useEffect(() => {

    fetchStudents();

    fetchClasses();

  }, []);

  const fetchStudents = async () => {

    try {

      const res =
        await API.get(
          '/students'
        );

      setStudents(
        res.data.data || []
      );

    } catch (error) {

      toast.error(
        'Failed to fetch students'
      );

    } finally {

      setLoading(false);

    }
  };

  const fetchClasses = async () => {

    try {

      const res =
        await API.get(
          '/classes'
        );

      setClasses(
        res.data.data || []
      );

    } catch (error) {

      console.error(
        'Failed to fetch classes'
      );

    }
  };

  const handleDelete = async (
    id
  ) => {

    if (
      !await decide('Delete the student record for ' + (students.find(row=>row._id===id)?.user?.name || 'this student') + '?', 'Delete student', 'danger')
    )
      return;

    try {

      await API.delete(
        `/students/${id}`
      );

      toast.success(
        'Student deleted!'
      );

      fetchStudents();

    } catch (error) {

      toast.error(
        'Failed to delete student'
      );

    }
  };

  const filteredStudents =
    students.filter(

      (s) =>

        s.user?.name
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||

        s.enrollmentNumber
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  return (

    <Layout>

      <Navbar
        title="Students"
        subtitle={`Total: ${students.length} students`}
      />

      {/* Search & Actions */}

      <div className="card mb-4">

        <div className="flex items-center justify-between gap-4 flex-wrap">

          <input
            type="text"
            aria-label="Search students by name or enrolment number" placeholder="Name or enrolment number"
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="input-field max-w-md"
          />

          <div className="flex items-center gap-3 flex-wrap">

            {/* Generate All ID Cards */}

            <button
              onClick={async () => {

                if (
                  filteredStudents.length ===
                  0
                ) {

                  return toast.error(
                    'No students to generate'
                  );
                }

                if (
                  await decide(`Generate ID cards for ${filteredStudents.length} students?`, 'Generate ID cards')
                ) {

                  const data =
                    filteredStudents.map(
                      (s) => ({

                        name:
                          s.user
                            ?.name,

                        class:
                          s.class
                            ?.name,

                        section:
                          s.section,

                        rollNumber:
                          s.rollNumber,

                        enrollmentNumber:
                          s.enrollmentNumber,

                        dateOfBirth:
                          s.dateOfBirth,

                        bloodGroup:
                          s.bloodGroup,

                      })
                    );

                  generateBulkIDCards(
                    data
                  );

                  toast.success(
                    'Generating ID cards...'
                  );
                }
              }}
              className="btn-secondary flex items-center gap-2"
            >

              <UiCreditCard className="erp-icon" aria-hidden="true"/> Generate All ID Cards

            </button>

            {/* Add Student */}

            <button
              onClick={() =>
                setShowModal(true)
              }
              className="btn-primary flex items-center gap-2"
            >

              <UiPlus className="erp-icon" aria-hidden="true"/> Add Student

            </button>

          </div>

        </div>

      </div>

      {/* Students Table */}

      <div className="card p-0 overflow-hidden">

        <div className="overflow-x-auto">

          <table data-records="" className="w-full">

            <thead>

              <tr className="table-header">

                <th className="px-6 py-4 text-left">
                  Student
                </th>

                <th className="px-6 py-4 text-left">
                  Enrollment
                </th>

                <th className="px-6 py-4 text-left">
                  Class
                </th>

                <th className="px-6 py-4 text-left">
                  Section
                </th>

                <th className="px-6 py-4 text-left">
                  Roll No.
                </th>

                <th className="px-6 py-4 text-left">
                  Status
                </th>

                <th className="px-6 py-4 text-left">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {loading ? (

                <tr>

                  <td
                    colSpan={7}
                    className="text-center py-8 text-gray-500"
                  >

                    <PendingRows compact/>

                  </td>

                </tr>

              ) : filteredStudents.length ===
                0 ? (

                <tr>

                  <td
                    colSpan={7}
                    className="text-center py-16"
                  >

                    <EmptyArt><UiGraduationCap className="erp-icon" aria-hidden="true"/></EmptyArt>

                    <p className="text-gray-500">

                      No students found

                    </p>

                    <p className="text-gray-400 text-sm mt-1">

                      {search ? 'Try a different name or enrolment number.' : 'Use Add Student to create a record.'}

                    </p>

                  </td>

                </tr>

              ) : (

                filteredStudents.map(
                  (student) => (

                    <tr
                      key={
                        student._id
                      }
                      className="hover:bg-gray-50"
                    >

                      {/* Student */}

                      <td data-label="Student" className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">

                            <span className="text-blue-600 font-semibold text-sm">

                              {student.user?.name?.charAt(
                                0
                              ) || 'S'}

                            </span>

                          </div>

                          <div>

                            <p className="font-medium text-gray-800">

                              {student.user?.name}

                            </p>

                            <p className="text-xs text-gray-500">

                              {student.user?.email}

                            </p>

                          </div>

                        </div>

                      </td>

                      {/* Enrollment */}

                      <td data-label="Enrollment" className="px-6 py-4 text-gray-600 text-sm font-mono">

                        {student.enrollmentNumber}

                      </td>

                      {/* Class */}

                      <td data-label="Class" className="px-6 py-4 text-gray-600">

                        {student.class?.name ||
                          'N/A'}

                      </td>

                      {/* Section */}

                      <td data-label="Section" className="px-6 py-4 text-gray-600">

                        {student.section}

                      </td>

                      {/* Roll */}

                      <td data-label="Roll No." className="px-6 py-4 text-gray-600">

                        {student.rollNumber}

                      </td>

                      {/* Status */}

                      <td data-label="Status" className="px-6 py-4">

                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            student.isActive

                              ? 'bg-green-100 text-green-700'

                              : 'bg-red-100 text-red-700'
                          }`}
                        >

                          {student.isActive
                            ? 'Active'
                            : 'Inactive'}

                        </span>

                      </td>

                      {/* Actions */}

                      <td data-label="Actions" className="px-6 py-4">

                        {/* ID Card */}

                        <button
                          onClick={() => {

                            generateStudentIDCard(

                              {

                                name:
                                  student
                                    .user
                                    ?.name,

                                class:
                                  student
                                    .class
                                    ?.name,

                                section:
                                  student
                                    .section,

                                rollNumber:
                                  student
                                    .rollNumber,

                                enrollmentNumber:
                                  student
                                    .enrollmentNumber,

                                dateOfBirth:
                                  student
                                    .dateOfBirth,

                                bloodGroup:
                                  student
                                    .bloodGroup,

                              }
                            );

                            toast.success(
                              'ID card generated!'
                            );
                          }}
                          className="text-blue-600 hover:underline text-sm font-medium mr-3"
                        >

                          <UiCreditCard className="erp-icon" aria-hidden="true"/> ID Card

                        </button>

                        {/* Delete */}

                        <button
                          onClick={() =>
                            handleDelete(
                              student._id
                            )
                          }
                          className="text-red-600 hover:underline text-sm font-medium"
                        >

                          Delete

                        </button>

                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Add Student Modal */}

      {showModal && <AccountDialog kind="Student" records={students} classes={classes} close={()=>setShowModal(false)} refresh={fetchStudents}/>}
    </Layout>
  );
};

export default Students;
