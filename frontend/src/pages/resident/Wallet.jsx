import { useState } from "react";
import { Coins, TrendingUp, Gift } from "lucide-react";

import StatCard from "../../components/StatCard";

import {
  useGetWalletQuery,
  useGetTransactionsQuery,
} from "../../features/wallet/walletApi";

import "../admin/Management.css";
import "../admin/AdminDashboard.css";

function Wallet() {
  const [page, setPage] = useState(1);

  const {
    data: wallet,
    isLoading: walletLoading,
    isError: walletError,
  } = useGetWalletQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const {
    data: transactions,
    isLoading: transactionsLoading,
    isFetching,
    isError: transactionsError,
  } = useGetTransactionsQuery(
    { page, limit: 5 },
    { refetchOnMountOrArgChange: true },
  );

  if (walletLoading) {
    return <p>Loading wallet...</p>;
  }

  if (walletError) {
    return <p>Failed to load wallet information.</p>;
  }

  const balance = wallet?.data ?? {};
  const history = transactions?.data ?? [];
  const totalPages = Math.max(transactions?.totalPages ?? 1, 1);

  return (
    <div>
      <h1 className="dashboard-title">My Wallet</h1>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard
          title="Available Points"
          value={balance.pointsBalance}
          icon={Coins}
        />

        <StatCard
          title="Total Points Earned"
          value={balance.totalEarned}
          icon={TrendingUp}
        />

        <StatCard
          title="Total Points Redeemed"
          value={balance.totalRedeemed}
          icon={Gift}
        />
      </div>

      <div className="management-card">
        <h2>Transaction History</h2>

        {transactionsLoading || isFetching ? (
          <p>Loading transactions...</p>
        ) : transactionsError ? (
          <p>Failed to load transactions.</p>
        ) : history.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transaction</th>
                  <th>Description</th>
                  <th>Points</th>
                </tr>
              </thead>

              <tbody>
                {history.map((transaction) => (
                  <tr key={transaction._id}>
                    <td>
                      {new Date(transaction.createdAt).toLocaleDateString(
                        "en-IN",
                      )}
                    </td>

                    <td>
                      <span
                        className={
                          transaction.type === "credit"
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        {transaction.type === "credit" ? "Earned" : "Redeemed"}
                      </span>
                    </td>

                    <td>
                      {transaction.type === "credit"
                        ? "Recycling pickup completed"
                        : "Reward redeemed"}
                    </td>

                    <td
                      className={
                        transaction.type === "credit"
                          ? "points-credit"
                          : "points-debit"
                      }
                    >
                      {transaction.type === "credit" ? "+" : "-"}
                      {transaction.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <button
            className="secondary-button"
            disabled={page === 1 || isFetching}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Wallet;
