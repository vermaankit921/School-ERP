import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import AccountDialog from '../../components/AccountDialog';
import { CreditCard as UiCreditCard, Plus as UiPlus, Trash2 as UiTrash2, User as UiUser } from 'lucide-react';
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

  const [details, setDetails] = useState(null);
  const [showModal, setShowModal] =
    useState(false);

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

  const handleDelete =
    async (id) => {

      if (
        !await decide('Delete the teacher record for ' + (teachers.find(row=>row._id===id)?.user?.name || 'this teacher') + '?', 'Delete teacher', 'danger')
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
        title="Teachers"
        subtitle={`Total: ${teachers.length} teachers`}
      />

      {/* Search */}

      <div className="card mb-4">

        <div className="flex justify-between gap-4 flex-wrap">

          <input
            type="text"
            placeholder="Search teachers..."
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

            <UiPlus className="erp-icon" aria-hidden="true"/> Add Teacher

          </button>

        </div>

      </div>

      {/* Teachers Grid */}

      {loading ? (

        <PendingRows/>

      ) : filtered.length ===
        0 ? (

        <div className="card text-center py-16">

          <EmptyArt><UiUser className="erp-icon" aria-hidden="true"/></EmptyArt>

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

                  <div className="w-14 h-14 rounded-full bg-gradient-to-br erp-avatar flex items-center justify-center text-white text-xl font-bold">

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

                  <button onClick={() => setDetails(teacher)} className="flex-1 btn-secondary text-sm">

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

                    <UiCreditCard className="erp-icon" aria-hidden="true"/> ID

                  </button>

                  {/* Delete */}

                  <button aria-label="Delete"
                    onClick={() =>
                      handleDelete(
                        teacher._id
                      )
                    }
                    className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm"
                  >

                    <UiTrash2 className="erp-icon" aria-hidden="true"/>

                  </button>

                </div>

              </div>
            )
          )}

        </div>

      )}

      {/* Add Teacher Modal */}

      {details && <div className="fixed inset-0 flex items-center justify-center p-4">
        <section role="dialog" aria-modal="true" aria-label="Teacher details" className="card w-full max-w-md">
          <h2 className="text-xl font-semibold">{details.user?.name}</h2>
          <dl className="my-4">
            {Object.entries({
              'Employee ID':details.employeeId, Email:details.user?.email,
              Phone:details.user?.phone, Subjects:details.subjects?.join(', '),
              Qualification:details.qualification, 'Experience (years)':details.experience,
            }).map(([label,value])=><div className="erp-row" key={label}>
              <dt className="w-32 shrink-0 text-gray-500">{label}</dt><dd>{value ?? '—'}</dd>
            </div>)}
          </dl>
          <button autoFocus className="btn-secondary" onClick={()=>setDetails(null)}
            onKeyDown={event=>{if(event.key==='Escape')setDetails(null);}}>Close</button>
        </section>
      </div>}

      {showModal && <AccountDialog kind="Teacher" records={teachers} close={()=>setShowModal(false)} refresh={fetchTeachers}/>}
    </Layout>
  );
};

export default Teachers;
