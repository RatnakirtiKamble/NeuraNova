import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApplications } from '../contexts/ApplicationContext';
import { useUsers } from '../contexts/UserContext';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { ArrowLeft, Check, X } from 'lucide-react';

const EmployerApplicationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { applications, updateApplicationStatus } = useApplications();
  const { users } = useUsers();

  const passedApp = (location.state as any)?.application;
  const [application, setApplication] = useState<any | null>(
    passedApp ?? applications.find(app => app.id === id) ?? null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (application) return;

      setLoading(true);
      try {
        const res = await api.get(`/applications/${id}`);
        if (!mounted) return;
        setApplication(res.data);
      } catch (err) {
        console.error('Failed to load application', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [id, application]);

  const freelancer = application
    ? users.find(u =>
        u.id === application.freelancerId ||
        application.worker_id ||
        application.workerId
      )
    : null;

  const [processing, setProcessing] = useState(false);
  const [contractAddress, setContractAddress] = useState<string | null>(
    application?.contract_address ?? application?.contractAddress ?? null
  );
  const [processError, setProcessError] = useState<string | null>(null);

  if (loading) return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4 text-center">Loading...</div>
    </div>
  );

  if (!application) return <Navigate to="/employer/applications" />;

  const handleDecision = async (status: 'accepted' | 'rejected') => {
    try {
      const payload = { status: status === 'accepted' ? 'ACCEPTED' : 'REJECTED' };
      await api.put(`/applications/accept/${application.id}`, payload);

      updateApplicationStatus(application.id, status);
      setApplication({ ...application, status });

      if (status === 'accepted') {
        setContractAddress(application?.contract_address ?? null);
        setProcessError(null);
      }
    } catch (err) {
      console.error('Decision failed', err);
      alert('Failed to update application status');
    }
  };

  /**
   * Escrow Initialization (On-Ramp + Contract Reference)
   * Generates:
   * - Escrow reference address
   * - Payment reference ID
   * Sends both to backend
   */
  const handleInitializeEscrow = async () => {
  if (!application) return;
  setProcessError(null);

  try {
    setProcessing(true);

    const escrowReference = `0xESCROW${application.id.toString().padStart(34, '0')}`;
    const paymentReference = `PAY-${Date.now()}-${Math.floor(Math.random() * 9999)}`;

    setContractAddress(escrowReference);

    await api.post(`/contracts/establish/${application.id}`, {
      objective:
        application.jobTitle ??
        application.title ??
        application.objective ??
        "Freelance Contract",
      payout_amount:
        application.bidAmount ??
        application.offer ??
        application.amount ??
        application.payout_amount ??
        0,
      contract_address: escrowReference
    });

    setApplication({
      ...application,
      contract_address: escrowReference,
      payment_reference: paymentReference
    });

  } catch (err) {
    console.error("Escrow initialization failed", err);
    setProcessError("Unable to initialize escrow processing.");
  } finally {
    setProcessing(false);
  }
};


  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto py-8 px-4">

        <Link
          to={
            application?.jobId
              ? `/employer/jobs/${application.jobId}/applicants`
              : application?.job_id
              ? `/employer/jobs/${application.job_id}/applicants`
              : '/employer/applications'
          }
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to All Applications
        </Link>

        <div className="card">
          <h1 className="text-2xl font-bold mb-2">
            Application from {freelancer?.fullName || application.worker_name || 'a freelancer'}
          </h1>

          <p className="text-gray-600 mb-4">Read their proposal below.</p>

          <div className="bg-gray-50 p-4 rounded-lg border">
            <p className="text-gray-800 whitespace-pre-wrap">
              {application.proposal ??
                application.proposedSolution ??
                application.proposed_solution}
            </p>
          </div>

          {application.status === 'PENDING' && (
            <div className="flex justify-end gap-4 mt-6 border-t pt-4">
              <button
                onClick={() => handleDecision('rejected')}
                className="btn-secondary bg-red-500 text-white hover:bg-red-600 flex items-center gap-2"
              >
                <X size={18} /> Reject
              </button>

              <button
                onClick={() => handleDecision('accepted')}
                className="btn-primary bg-green-500 hover:bg-green-600 flex items-center gap-2"
              >
                <Check size={18} /> Approve & Start Project
              </button>
            </div>
          )}

          {(application.status === 'accepted' || application.status === 'ACCEPTED') &&
            !contractAddress && (
              <div className="mt-6 border-t pt-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h3 className="font-bold text-lg mb-2">Initialize Escrow</h3>
                  <p className="text-gray-600 mb-4">
                    This will initiate the on-ramp process and generate an escrow reference for this project.
                  </p>

                  {processError && (
                    <p className="text-sm text-red-600 mb-2">{processError}</p>
                  )}

                  <div className="flex items-center gap-3 justify-center">
                    <button
                      onClick={handleInitializeEscrow}
                      disabled={processing}
                      className="btn-primary px-4 py-2"
                    >
                      {processing ? 'Processing...' : 'Initialize Escrow'}
                    </button>
                  </div>
                </div>
              </div>
            )}

          {contractAddress && (
            <div className="mt-6 border-t pt-4 text-center">
              <p className="text-sm text-gray-600">Escrow Reference Address:</p>
              <span className="text-primary-600 font-mono break-all">{contractAddress}</span>

              {application.payment_reference && (
                <>
                  <p className="text-sm text-gray-600 mt-2">Payment Reference:</p>
                  <span className="text-primary-600 font-mono break-all">
                    {application.payment_reference}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerApplicationDetailsPage;
