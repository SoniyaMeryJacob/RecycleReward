import { useState, useRef } from "react";
import { Gift, Coins } from "lucide-react";

import { useGetRewardsQuery } from "../../features/rewards/rewardApi";
import { useGetWalletQuery } from "../../features/wallet/walletApi";

import {
  useRedeemRewardMutation,
  useGetRedemptionsQuery,
} from "../../features/redemptions/redemptionApi";

import "../admin/Management.css";
import "./RewardsStore.css";

function RewardsStore() {
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const requestKeys = useRef({});

  const {
    data: rewardsData,
    isLoading: rewardsLoading,
    isError: rewardsError,
  } = useGetRewardsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const {
    data: walletData,
    isLoading: walletLoading,
    isError: walletError,
  } = useGetWalletQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const {
    data: historyData,
    isLoading: historyLoading,
    isFetching: historyFetching,
    isError: historyError,
  } = useGetRedemptionsQuery({
    page,
    limit: 5,
  });

  const [redeemReward, { isLoading: isRedeeming }] = useRedeemRewardMutation();

  const rewards = (rewardsData?.data ?? []).filter(
    (reward) => reward.isActive !== false,
  );

  const pointsBalance = walletData?.data?.pointsBalance;
  const history = historyData?.data ?? [];
  const totalPages = Math.max(historyData?.totalPages ?? 1, 1);

  const handleRedeem = async (reward) => {
    if (
      !window.confirm(`Redeem ${reward.name} for ${reward.pointsCost} points?`)
    ) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const requestKey = requestKeys.current[reward._id] || crypto.randomUUID();

      requestKeys.current[reward._id] = requestKey;

      const response = await redeemReward({
        rewardId: reward._id,
        requestKey,
      }).unwrap();

      delete requestKeys.current[reward._id];

      const voucherCode = response.data?.redemption?.voucherCode;

      setMessage(
        voucherCode
          ? `Reward redeemed! Voucher: ${voucherCode}`
          : "Reward redeemed successfully!",
      );

      setPage(1);
    } catch (err) {
      setError(err?.data?.message || "Redemption failed");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">Rewards Store</h1>

      <div className="balance-banner">
        <Coins size={28} />

        <div>
          <p>Available Points</p>
          <h2>
            {walletLoading ? "Loading..." : (pointsBalance ?? "Unavailable")}
          </h2>
        </div>
      </div>

      {message && (
        <p className="login-success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <h2>Available Rewards</h2>

      {rewardsLoading ? (
        <p>Loading rewards...</p>
      ) : rewardsError ? (
        <p>Failed to load rewards.</p>
      ) : rewards.length === 0 ? (
        <p>No rewards available.</p>
      ) : (
        <div className="rewards-grid">
          {rewards.map((reward) => {
            const canRedeem =
              !walletError &&
              pointsBalance != null &&
              pointsBalance >= reward.pointsCost &&
              reward.stock > 0;

            return (
              <div className="reward-card" key={reward._id}>
                <div className="reward-icon">
                  <Gift size={36} />
                </div>

                <h3>{reward.name}</h3>
                <p>{reward.description}</p>

                <div className="reward-points">{reward.pointsCost} points</div>

                <p>Available stock: {reward.stock}</p>

                <button
                  className="primary-button"
                  disabled={!canRedeem || isRedeeming}
                  onClick={() => handleRedeem(reward)}
                >
                  {isRedeeming
                    ? "Processing..."
                    : reward.stock === 0
                      ? "Out of Stock"
                      : pointsBalance == null
                        ? "Balance Unavailable"
                        : pointsBalance < reward.pointsCost
                          ? "Insufficient Points"
                          : "Redeem Reward"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="management-card">
        <h2>Redemption History</h2>

        {historyLoading || historyFetching ? (
          <p>Loading redemption history...</p>
        ) : historyError ? (
          <p>Failed to load redemption history.</p>
        ) : history.length === 0 ? (
          <p>No rewards redeemed yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Reward</th>
                  <th>Points Spent</th>
                  <th>Voucher Code</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item._id}>
                    <td>{item.rewardId?.name ?? "Reward"}</td>
                    <td>{item.pointsSpent}</td>

                    <td>
                      <span className="voucher-code">{item.voucherCode}</span>
                    </td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN")
                        : "—"}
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
            disabled={page === 1 || historyFetching}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={page >= totalPages || historyFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default RewardsStore;
