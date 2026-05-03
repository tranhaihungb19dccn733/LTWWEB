import React, { useCallback, useEffect, useState } from "react";
import { Typography, Divider, Link as MuiLink, Box, TextField, Button } from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * Format date to Vietnamese format: HH:MM:SS DD/MM/YYYY
 */
function formatDateVN(dateString) {
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;
}

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos({ refreshKey, user }) {
    const { userId } = useParams();
        const [photos, setPhotos] = useState([]);
        const [targetUser, setTargetUser] = useState(null);
        const [commentValues, setCommentValues] = useState({});
        const [error, setError] = useState("");

        const loadData = useCallback(async () => {
            try {
                setError("");
                const [photosData, userData] = await Promise.all([
                    fetchModel(`/photosOfUser/${userId}`),
                    fetchModel(`/user/${userId}`),
                ]);
                setPhotos(Array.isArray(photosData) ? photosData : []);
                setTargetUser(userData);
            } catch (err) {
                setPhotos([]);
                setTargetUser(null);
                setError(err.message || "Không thể tải danh sách ảnh");
            }
        }, [userId]);

        useEffect(() => {
            loadData();
        }, [loadData, refreshKey]);

        const submitComment = async (photoId) => {
            const text = (commentValues[photoId] || "").trim();
            if (!text) {
                setError("Bình luận không được để trống");
                return;
            }

            try {
                setError("");
                await fetchModel(`/commentsOfPhoto/${photoId}`, {
                    method: "POST",
                    body: { comment: text },
                });
                setCommentValues((prev) => ({ ...prev, [photoId]: "" }));
                await loadData();
            } catch (err) {
                setError(err.message || "Không thể thêm bình luận");
            }
        };

        if (!targetUser) {
                return <Typography variant="body1">{error || "Đang tải danh sách ảnh..."}</Typography>;
    }

    return (
        <div>
                        <Typography variant="h5">Ảnh của {targetUser.first_name} {targetUser.last_name}</Typography>
                        {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
            {photos.map((photo) => (
                <div key={photo._id}>
                    <img src={`/images/${photo.file_name}`} alt={photo.file_name} style={{ maxWidth: '100%', marginTop: '10px', marginBottom: '10px' }} />
                    <Typography variant="body2" style={{ marginBottom: '8px' }}>
                        {formatDateVN(photo.date_time)}
                    </Typography>
                                        <Typography variant="h6">Bình luận ({photo.comments ? photo.comments.length : 0})</Typography>
                    {photo.comments && photo.comments.length > 0 ? (
                        photo.comments.map((comment) => (
                            <div key={comment._id} style={{ marginBottom: '15px' }}>
                                <Typography variant="body2" style={{ marginBottom: '5px' }}>
                                                                        <MuiLink component={Link} to={`/users/${comment.user?._id}`}>
                                                                            {comment.user ? `${comment.user.first_name} ${comment.user.last_name}` : "Người dùng không xác định"}
                                    </MuiLink> - {formatDateVN(comment.date_time)}
                                </Typography>
                                <Typography variant="body1">{comment.comment}</Typography>
                                <Divider style={{ marginTop: '10px' }} />
                            </div>
                        ))
                    ) : (
                                                <Typography variant="body2" style={{ color: '#999' }}>Chưa có bình luận</Typography>
                    )}

                                        {user && (
                                            <Box sx={{ display: "flex", gap: 1, my: 2 }}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label="Viết bình luận"
                                                    value={commentValues[photo._id] || ""}
                                                    onChange={(e) =>
                                                        setCommentValues((prev) => ({
                                                            ...prev,
                                                            [photo._id]: e.target.value,
                                                        }))
                                                    }
                                                />
                                                <Button variant="contained" onClick={() => submitComment(photo._id)}>
                                                    Gửi
                                                </Button>
                                            </Box>
                                        )}
                    <Divider style={{ margin: '20px 0' }} />
                </div>
            ))}
        </div>
    );
}

export default UserPhotos;
