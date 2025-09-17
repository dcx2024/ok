const {
  createVote,
  getVotesByCandidate,
  getAllVoteCounts,
  hasVoted
} = require('../model/voteModel');

// Helper function to always return clean IPv4 address
const getIPv4Address = (req) => {
  let ip =
    req.headers['x-forwarded-for'] || // If behind a proxy like Nginx
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    (req.connection?.socket ? req.connection.socket.remoteAddress : null);

  if (!ip) return null;

  // If IPv6 localhost (::1), return IPv4 localhost
  if (ip === '::1') return '127.0.0.1';

  // If IPv6-mapped IPv4 (::ffff:192.168.1.50), strip the "::ffff:"
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }

  return ip;
};

// Get vote count for a specific candidate
const getVoteCount = async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    const count = await getVotesByCandidate(candidateId);
    res.json({ candidateId, voteCount: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all vote counts
const getAllVotes = async (req, res) => {
  try {
    const results = await getAllVoteCounts();
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Check if an IP has voted
const checkIfVoted = async (req, res) => {
  try {
    const ip = getIPv4Address(req);
    const voted = await hasVoted(ip);
    res.json({ hasVoted: voted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Submit a vote
const castVote = async (req, res) => {
  const { candidateId, candidateName, maidenName } = req.body;
  const voterIp = getIPv4Address(req);

  if (!maidenName || maidenName.trim() === '') {
    return res.status(400).json({ error: 'Maiden name is required' });
  }

  try {
    const vote = await createVote(candidateId, candidateName, voterIp, maidenName);
    res.status(201).json({ message: 'Vote recorded', vote });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  castVote,
  checkIfVoted,
  getVoteCount,
  getAllVotes
};