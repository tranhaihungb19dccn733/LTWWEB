import React, { useEffect, useState } from "react";
import { Typography, Button } from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
    const { userId } = useParams();
        const [user, setUser] = useState(null);
        const [error, setError] = useState("");

        useEffect(() => {
            const loadUser = async () => {
                try {
                    setError("");
                    const data = await fetchModel(`/user/${userId}`);
                    setUser(data);
                } catch (err) {
                    setUser(null);
                    setError(err.message || "Không thể tải thông tin người dùng");
                }
            };
            loadUser();
        }, [userId]);

    if (!user) {
                return <Typography variant="body1">{error || "Đang tải thông tin người dùng..."}</Typography>;
    }

    return (
        <div>
            <Typography variant="h5">{`${user.first_name} ${user.last_name}`}</Typography>
                        <Typography variant="body1"><strong>Địa điểm:</strong> {user.location}</Typography>
                        <Typography variant="body1"><strong>Mô tả:</strong> {user.description}</Typography>
                        <Typography variant="body1"><strong>Nghề nghiệp:</strong> {user.occupation}</Typography>
            <Button variant="contained" component={Link} to={`/photos/${userId}`}>
                                Xem ảnh
            </Button>
        </div>
    );
}

export default UserDetail;
